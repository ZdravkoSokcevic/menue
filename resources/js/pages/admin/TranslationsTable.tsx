import CountriesAPI from "@/api/CountriesAPI";
import { ICountry, TCountries } from "@/types/TCountries";
import { Box, Paper } from "@mui/material";
import { FieldArray, Form, Formik, FormikProps, Field, getIn } from "formik";
import React from "react";
import { Table, Form as BsForm, ToggleButton, Button } from "react-bootstrap";
import { FaPlus, FaSave, FaTrash } from "react-icons/fa";
import * as Yup from "yup";

/**
 * SERVER SHAPE: a flat list, one record per key AND language.
 * The table shows one row per key with a column per language, and the two
 * helpers at the bottom (toRows / toServer) convert between the shapes.
 */
export interface IServerTranslation {
    key: string;
    fallback: string;
    translation: string;
    company_id?: number;
    language_id: number;
    type: number;
    isNew?: number;
}

interface ITranslationRow {
    key: string;
    fallback: string;
    type: number;
    company_id?: number;
    // translation text per language, keyed "lang_<language_id>"
    // (a bare number would make Formik treat the path as an array index)
    translations: { [field: string]: string };
    // which languages already exist on the server, so new records get isNew: 1
    existing: { [field: string]: boolean };
    isNew?: boolean; // only new rows have an editable key
}

const DEFAULT_TYPE = 1; // TODO: set the type new keys should get

interface IFormValues {
    items: ITranslationRow[];
}

interface IProps {}
interface IState {
    countries: TCountries;
    selectedCodes: string[];
    initialValues: IFormValues;
}

class TranslationsTable extends React.Component<IProps, IState> {
    private formikRef = React.createRef<FormikProps<IFormValues>>();

    constructor(props: IProps) {
        super(props);
        this.state = {
            countries: [],
            selectedCodes: [],
            initialValues: { items: [] },
        };
    }

    componentDidMount(): void {
        void this.loadData();
    }

    loadData = async () => {
        const countries = (await CountriesAPI.getCountries()) ?? [];

        // TODO: replace with your real API call, e.g. await TranslationsAPI.getAll()
        const server: IServerTranslation[] = [];

        const fields = this.languagesOf(countries).map(({ field }) => field);
        const mandatory = this.languagesOf(countries)
            .filter(({ country }) => country.mandatory)
            .map(({ field }) => field);

        this.setState({
            countries,
            selectedCodes: mandatory.length ? mandatory : fields.slice(0, 1),
            initialValues: { items: toRows(server, fields) },
        });
    };

    // ---------- languages ----------

    // every country with a language: its id, the form field for it, and a display code
    languagesOf = (
        countries: TCountries
    ): Array<{ id: number; field: string; code: string; country: ICountry }> =>
        countries
            .filter((c) => c.language?.id !== undefined && c.language?.id !== null)
            .map((c) => {
                const id = Number(c.language!.id);
                return {
                    id,
                    field: langField(id),
                    code: String(c.language!.code ?? id),
                    country: c,
                };
            });

    languages = () => this.languagesOf(this.state.countries);

    mandatoryCodes = (): string[] =>
        this.languages()
            .filter(({ country }) => country.mandatory)
            .map(({ field }) => field);

    toggleLanguage = (field: string) => {
        if (this.mandatoryCodes().includes(field)) return; // required columns stay visible
        this.setState((prev) => ({
            selectedCodes: prev.selectedCodes.includes(field)
                ? prev.selectedCodes.filter((c) => c !== field)
                : [...prev.selectedCodes, field],
        }));
    };

    // ---------- validation ----------

    getValidationSchema = () => {
        const translationShape: Record<string, Yup.StringSchema> = {};

        this.languages().forEach(({ field, country }) => {
            const base = Yup.string()
                .max(65535)
                .test("min-if-filled", "At least 2 characters", (v) => !v || v.length >= 2);
            translationShape[field] = country.mandatory
                ? base.required(`${country.common_name} translation is required!`)
                : base;
        });

        return Yup.object().shape({
            items: Yup.array().of(
                Yup.object().shape({
                    key: Yup.string()
                        .min(2)
                        .max(30)
                        .required("The key is required!")
                        .test("unique-key", "This key already exists", function (value) {
                            const items = (this.options as { from?: Array<{ value: IFormValues }> })
                                .from?.[1]?.value.items ?? [];
                            return items.filter((i) => i.key === value).length <= 1;
                        }),
                    fallback: Yup.string().min(2).max(65535).required("The fallback is required!"),
                    translations: Yup.object().shape(translationShape),
                })
            ),
        });
    };

    // ---------- rendering ----------

    renderInput = (name: string, formik: FormikProps<IFormValues>, placeholder?: string) => {
        const error = getIn(formik.errors, name);
        const invalid = !!error && formik.submitCount > 0;

        return (
            <>
                <Field
                    as={BsForm.Control}
                    id={name}
                    name={name}
                    size="sm"
                    placeholder={placeholder}
                    isInvalid={invalid}
                />
                {invalid && (
                    <BsForm.Control.Feedback type="invalid" className="d-block">
                        {error}
                    </BsForm.Control.Feedback>
                )}
            </>
        );
    };

    renderLanguageSwitcher = () => {
        const mandatory = this.mandatoryCodes();
        return (
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                <span className="small text-uppercase text-body-secondary me-1">Languages</span>
                {this.languages().map(({ field, code, country }) => {
                    const isMandatory = mandatory.includes(field);
                    const checked = this.state.selectedCodes.includes(field);
                    return (
                        <ToggleButton
                            key={field}
                            id={`lang-toggle-${field}`}
                            type="checkbox"
                            size="sm"
                            variant={checked ? "primary" : "outline-secondary"}
                            checked={checked}
                            value={field}
                            disabled={isMandatory}
                            title={isMandatory ? "Required language, always shown" : undefined}
                            onChange={() => this.toggleLanguage(field)}
                        >
                            {country.flag ? `${country.flag} ` : ""}
                            {code.toUpperCase()}
                            {isMandatory && " *"}
                        </ToggleButton>
                    );
                })}
            </div>
        );
    };

    render(): React.ReactNode {
        const visible = this.languages().filter(({ field }) => this.state.selectedCodes.includes(field));
        const allFields = this.languages().map(({ field }) => field);

        return (
            <div className="form-page">
                <Formik
                    initialValues={this.state.initialValues}
                    validationSchema={this.getValidationSchema()}
                    onSubmit={this.onSubmit}
                    innerRef={this.formikRef}
                    validateOnMount={false}
                    validateOnBlur={false}
                    validateOnChange={false}
                    enableReinitialize={true}
                >
                    {(formik) => (
                        <Form className="modal-form-content">
                            <div className="settings-page page">
                                <div className="main-content p-5 container">
                                    <div className="w-12 d-flex justify-content-between">
                                        <h4>Translations</h4>
                                    </div>

                                    <Paper elevation={2} sx={{ p: 2, mt: 2, borderRadius: 2 }}>
                                        <Box sx={{ flexGrow: 1, minHeight: 450 }}>
                                            {this.renderLanguageSwitcher()}

                                            <FieldArray name="items">
                                                {(helpers) => (
                                                    <>
                                                        <Table bordered hover responsive size="sm" className="align-middle mb-3">
                                                            <thead className="table-light">
                                                                <tr>
                                                                    <th style={{ minWidth: 180 }}>Key</th>
                                                                    <th style={{ minWidth: 200 }}>Fallback</th>
                                                                    {visible.map(({ field, code, country }) => (
                                                                        <th key={field} style={{ minWidth: 200 }}>
                                                                            {country.flag ? `${country.flag} ` : ""}
                                                                            {country.common_name ?? code.toUpperCase()}
                                                                            {country.mandatory && <span className="text-danger"> *</span>}
                                                                        </th>
                                                                    ))}
                                                                    <th style={{ width: 48 }} />
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {formik.values.items.length === 0 ? (
                                                                    <tr>
                                                                        <td
                                                                            colSpan={3 + visible.length}
                                                                            className="text-center text-body-secondary fst-italic py-4"
                                                                        >
                                                                            No translation keys yet.
                                                                        </td>
                                                                    </tr>
                                                                ) : (
                                                                    formik.values.items.map((row, i) => (
                                                                        <tr key={i}>
                                                                            {/* 1. key: read-only for saved rows, editable for new ones */}
                                                                            <td>
                                                                                {row.isNew ? (
                                                                                    this.renderInput(`items.${i}.key`, formik, "e.g. menu.title")
                                                                                ) : (
                                                                                    <code className="text-break">{row.key}</code>
                                                                                )}
                                                                            </td>

                                                                            {/* 2. fallback */}
                                                                            <td>{this.renderInput(`items.${i}.fallback`, formik, "Fallback text")}</td>

                                                                            {/* 3. translation per selected language */}
                                                                            {visible.map(({ field }) => (
                                                                                <td key={field}>
                                                                                    {this.renderInput(
                                                                                        `items.${i}.translations.${field}`,
                                                                                        formik,
                                                                                        row.fallback || undefined
                                                                                    )}
                                                                                </td>
                                                                            ))}

                                                                            <td className="text-center">
                                                                                {row.isNew && (
                                                                                    <Button
                                                                                        variant="link"
                                                                                        size="sm"
                                                                                        className="text-danger p-0"
                                                                                        aria-label="Remove row"
                                                                                        onClick={() => helpers.remove(i)}
                                                                                    >
                                                                                        <FaTrash />
                                                                                    </Button>
                                                                                )}
                                                                            </td>
                                                                        </tr>
                                                                    ))
                                                                )}
                                                            </tbody>
                                                        </Table>

                                                        <Button
                                                            variant="outline-primary"
                                                            size="sm"
                                                            onClick={() => helpers.push(emptyRow(allFields))}
                                                        >
                                                            <FaPlus className="me-1" /> Add key
                                                        </Button>
                                                    </>
                                                )}
                                            </FieldArray>
                                        </Box>
                                    </Paper>

                                    {/* FIXED STICKY FOOTER */}
                                    <div className="modal-actions-footer">
                                        <button
                                            type="submit"
                                            className="submit btn btn-primary btn-submit-save"
                                            disabled={formik.isSubmitting || !formik.dirty}
                                        >
                                            <FaSave />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        );
    }

    onSubmit = async (values: IFormValues) => {
        const payload = { translations: toServer(values.items, this.languages()) };

        // TODO: replace with your real API call, e.g. await TranslationsAPI.save(payload)
        console.log(payload);

        // after a successful save, the current values become the new baseline (dirty = false),
        // and every language that had text now exists on the server
        this.setState({
            initialValues: {
                items: values.items.map((row) => ({
                    ...row,
                    isNew: false,
                    existing: Object.fromEntries(
                        Object.entries(row.translations).map(([f, text]) => [f, row.existing[f] || text.trim() !== ""])
                    ),
                })),
            },
        });
    };
}

// ---------- shape conversion ----------

const langField = (languageId: number | string): string => `lang_${languageId}`;

const emptyRow = (fields: string[]): ITranslationRow => ({
    key: "",
    fallback: "",
    type: DEFAULT_TYPE,
    translations: Object.fromEntries(fields.map((f) => [f, ""])),
    existing: {},
    isNew: true,
});

// flat server list -> one row per key, with a translation per language
function toRows(server: IServerTranslation[], fields: string[]): ITranslationRow[] {
    const byKey = new Map<string, ITranslationRow>();

    (server ?? []).forEach((rec) => {
        const field = langField(rec.language_id);
        let row = byKey.get(rec.key);
        if (!row) {
            row = {
                key: rec.key,
                fallback: rec.fallback ?? "",
                type: rec.type ?? DEFAULT_TYPE,
                company_id: rec.company_id,
                translations: Object.fromEntries(fields.map((f) => [f, ""])),
                existing: {},
            };
            byKey.set(rec.key, row);
        }
        if (!row.fallback && rec.fallback) row.fallback = rec.fallback;
        row.translations[field] = rec.translation ?? "";
        row.existing[field] = true;
    });

    return Array.from(byKey.values()).sort((a, b) => a.key.localeCompare(b.key));
}

// one row per key -> flat server list, one record per key and language
function toServer(
    rows: ITranslationRow[],
    languages: Array<{ id: number; field: string }>
): IServerTranslation[] {
    const result: IServerTranslation[] = [];

    rows.forEach((row) => {
        languages.forEach(({ id, field }) => {
            const translation = (row.translations[field] ?? "").trim();
            const exists = !!row.existing[field];

            // skip languages that never had text and are still empty
            if (!translation && !exists) return;

            const record: IServerTranslation = {
                key: row.key.trim(),
                fallback: row.fallback,
                translation,
                language_id: id,
                type: row.type,
            };
            if (row.company_id !== undefined) record.company_id = row.company_id;
            if (!exists) record.isNew = 1;
            result.push(record);
        });
    });

    return result;
}

export default TranslationsTable;