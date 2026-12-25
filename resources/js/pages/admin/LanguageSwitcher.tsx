// LanguageSwitcher.tsx
import React from "react";
import { Button, CircularProgress, ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import CountriesAPI from "@/api/CountriesAPI";
import { ICountry } from "@/types/TCountries";
import { loadTranslations } from "@/helpers/Translate"; // your function that loads a language into the store
import UsersAPI from "@/api/UsersAPI";
import { IAPILanguage, ILanguage } from "@/types/TLanguages";

interface ILanguageOption {
    code: string;
    name: string;
    flag?: string;
    flagPng?: string;
}

interface IState {
    languages: IAPILanguage[];
    current: string;
    anchor: HTMLElement | null;
    busy: boolean;
}

const STORAGE_KEY = "adminLang";

const readSavedLanguage = (): string => {
    try {
        return localStorage.getItem(STORAGE_KEY) ?? "en";
    } catch {
        return "en";
    }
};

class LanguageSwitcher extends React.Component<Record<never, never>, IState> {
    private unmounted = false;

    state: IState = {
        languages: [],
        current: readSavedLanguage(),
        anchor: null,
        busy: false,
    };

    componentDidMount(): void {
        this.unmounted = false;
        void this.loadLanguages();
    }

    componentWillUnmount(): void {
        this.unmounted = true;
    }

    loadLanguages = async () => {
        const countries: ICountry[] = (await CountriesAPI.getCountries()) ?? [];
        if (this.unmounted) return;

        // one entry per language, even if several countries share it
        const seen = new Set<string>();
        const languages = countries
            .filter((c) => c.mandatory && c.language?.code)
            .map((c) => ({
                id: c.language?.id,
                code: String(c.language!.code).toLowerCase(),
                name: c.common_name,
                flag: c.flag,
                flagPng: c.flag_png,
                language: c.language as ILanguage
            }))
            .filter((l) => {
                if (seen.has(l.code)) return false;
                seen.add(l.code);
                return true;
            });

        this.setState({ languages });
    };

    pick = async (code: string, id: string) => {
        this.setState({ anchor: null });
        if (code === this.state.current) return;

        this.setState({ busy: true });
        try {
            let success = await UsersAPI.setPrefferedLanguage(id);
            if(success && success.data)
                await loadTranslations();
            try {
                localStorage.setItem(STORAGE_KEY, code);
            } catch {
                /* private mode */
            }
            if (!this.unmounted) this.setState({ current: code });
        } finally {
            if (!this.unmounted) this.setState({ busy: false });
        }
    };

    renderFlag = (lang?: ILanguageOption) => {
        if (lang?.flagPng) {
            return <img src={lang.flagPng} alt="" width={20} height={14} style={{ objectFit: "cover", borderRadius: 2 }} />;
        }
        return <span aria-hidden="true">{lang?.flag ?? "🌐"}</span>;
    };

    render(): React.ReactNode {
        const { languages, current, anchor, busy } = this.state;
        if (languages.length < 2) return null; // nothing to switch between

        const active = languages.find((l) => l.code === current);

        return (
            <>
                <Button
                    size="small"
                    color="inherit"
                    disabled={busy}
                    onClick={(e) => this.setState({ anchor: e.currentTarget })}
                    aria-haspopup="menu"
                    aria-expanded={!!anchor}
                    aria-label="Change language"
                    startIcon={this.renderFlag(active)}
                    endIcon={busy ? <CircularProgress size={14} /> : <KeyboardArrowDownIcon />}
                    sx={{ textTransform: "none", fontWeight: 600, minWidth: 0, px: 1.5 }}
                >
                    {current.toUpperCase()}
                </Button>

                <Menu
                    anchorEl={anchor}
                    open={!!anchor}
                    onClose={() => this.setState({ anchor: null })}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                    {languages.map((l) => (
                        <MenuItem key={l.code} selected={l.code === current} onClick={() => this.pick(l.code, l.id as string)}>
                            <ListItemIcon sx={{ minWidth: 32 }}>{this.renderFlag(l)}</ListItemIcon>
                            <ListItemText>{l.name}</ListItemText>
                            {l.code === current && <CheckIcon fontSize="small" sx={{ ml: 2 }} />}
                        </MenuItem>
                    ))}
                </Menu>
            </>
        );
    }
}

export default LanguageSwitcher;