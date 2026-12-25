import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Avatar, Box, Divider, IconButton, ListItemIcon, Menu, MenuItem, Tooltip, Typography } from "@mui/material";
import { IoIosExit } from "react-icons/io";
import { MdSwapHoriz } from "react-icons/md";
import { Store } from "@/reducers/Store";
import { T } from "@/helpers/Translate";

type RootState = ReturnType<typeof Store.getState>;

interface IUserLike {
    name?: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    picture?: string | null;
}

// TODO: point this at where the logged-in user lives in your store
const selectUser = (s: RootState): IUserLike | undefined =>
    (s as unknown as { user?: { user?: IUserLike } }).user?.user;

const displayNameOf = (u?: IUserLike): string =>
    [u?.first_name, u?.last_name].filter(Boolean).join(" ") || u?.name || u?.email || "";

const initialsOf = (name: string): string | undefined => {
    const parts = name.split(/[\s@.]+/).filter(Boolean);
    const letters = (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
    return letters ? letters.toUpperCase() : undefined;   // undefined shows MUI's generic person icon
};

const pictureUrlOf = (picture?: string | null): string | undefined => {
    if (!picture) return undefined;
    return /^(https?:)?\/\//.test(picture) || picture.startsWith("/") ? picture : `/storage/${picture}`;
};

interface IProps {
    onLogout: () => void | Promise<void>;
    onExitCompany?: () => void;
}

const UserMenu: React.FC<IProps> = ({ onLogout, onExitCompany }) => {
    const user = useSelector(selectUser);
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);

    const name = displayNameOf(user);
    const initials = initialsOf(name);
    const src = pictureUrlOf(user?.picture);
    const close = () => setAnchor(null);

    return (
        <>
            <Tooltip title={name || ""}>
                <IconButton
                    size="small"
                    onClick={(e) => setAnchor(e.currentTarget)}
                    aria-label="Account menu"
                    aria-haspopup="menu"
                    aria-expanded={!!anchor}
                >
                    {/* MUI shows the initials, or a generic icon, when there is no photo or it fails to load */}
                    <Avatar src={src} alt={name} sx={{ width: 36, height: 36, fontSize: 15 }}>
                        {initials}
                    </Avatar>
                </IconButton>
            </Tooltip>

            <Menu
                anchorEl={anchor}
                open={!!anchor}
                onClose={close}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                slotProps={{ paper: { sx: { minWidth: 240, mt: 1 } } }}
            >
                <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar src={src} alt={name} sx={{ width: 44, height: 44 }}>
                        {initials}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography fontWeight={600} noWrap>{name}</Typography>
                        {user?.email && (
                            <Typography variant="body2" color="text.secondary" noWrap>{user.email}</Typography>
                        )}
                    </Box>
                </Box>

                <Divider />

                {onExitCompany && (
                    <MenuItem onClick={() => { close(); onExitCompany(); }}>
                        <ListItemIcon><MdSwapHoriz size={20} /></ListItemIcon>
                        <T k="sidebar.exitCompany" fallback="Exit company" />
                    </MenuItem>
                )}

                {/* last item */}
                <MenuItem onClick={async () => { close(); await onLogout(); }} sx={{ color: "error.main" }}>
                    <ListItemIcon sx={{ color: "inherit" }}><IoIosExit size={20} /></ListItemIcon>
                    <T k="sidebar.logout" fallback="Logout" />
                </MenuItem>
            </Menu>
        </>
    );
};

export default UserMenu;