import CountriesAPI from "@/api/CountriesAPI";
import TranslationsAPI from "@/api/TranslationsAPI";
import AppHelper from "@/helpers/AppHelper";
import { showToast } from "@/helpers/Toast";
import { loadTranslations } from "@/helpers/Translate";
import { Store } from "@/reducers/Store";
import { ICountry, TCountries } from "@/types/TCountries";
import { ILanguage } from "@/types/TLanguages";
import { IServerTranslation, ITranslation, TServerTranslations, TServerUpdatePost, TTranslations } from "@/types/Translations";
import { Box, Button, Chip, Paper, Table, Tooltip, Typography } from "@mui/material";
import { Field, FieldArray, Form, Formik, FormikProps, getIn } from "formik";
import React from "react";
import { FaPlus, FaSave, FaTrash } from "react-icons/fa";
import { MdLock } from "react-icons/md";
import * as Yup from 'yup';

interface IProps {};
interface IState {
    translations: TTranslations;
    selectedLanguageTranslations: TTranslations;
    countries: TCountries;
    selectedCountry: ICountry;
    selectedCodes: String[];
    pendingChanges: boolean;
};

const translationsValidationSchema = 
Yup.object().shape({
    translations: Yup.array().of(
        Yup.object().shape({
            key: Yup.string().required('The key is required!'),
            fallback: Yup.string().required('The fallback is required!'),
            translation: Yup.string().required('A translation is required!')
        })
    ) 
});

const langField = (languageId: number | string): string => `lang_${languageId}`;

class Translations extends React.Component<IProps, IState>
{
    private formikRef = React.createRef<FormikProps<{translations: TTranslations}>>();
    constructor(props: IProps)
    {
        super(props);
        this.state = {
            translations: [],
            selectedLanguageTranslations: [],
            countries: [],
            selectedCountry: {} as ICountry,
            pendingChanges: false,
            selectedCodes: []
        }
    }

    getFormSchema = () => {
        const savedKeys = new Set(this.state.translations.map((t) => t.key.trim()));

        return Yup.object({
            translations: Yup.array().of(
                Yup.object({
                    key: Yup.string()
                        .trim()
                        .required('The key is required!')
                        .min(2, 'The key must be at least 2 characters')
                        .max(30, 'The key can be at most 30 characters')
                        .test('unique-key', 'This key already exists', function (value) {
                            const row = this.parent as ITranslation;
                            if (!row.isNew || !value) return true;

                            const rows = ((this as any).from?.[1]?.value?.translations ?? []) as TTranslations;
                            const twiceInForm = rows.filter((r) => r.key.trim() === value).length > 1;
                            return !twiceInForm && !savedKeys.has(value);
                        }),
                    fallback: Yup.string().required('The fallback is required!'),
                    translation: Yup.string().required('A translation is required!'),
                })
            ),
        });
    };

    getValidationSchema = () => {

        const translationShape: any = {};

        this.state.countries.forEach((country: ICountry) => {
            let code = country.language?.code;
            if(!code) {
                console.log('TLD NOT exists');
            }else {
                // if(country.mandatory)
                //     debugger;
                translationShape[code as any] = Yup.object().shape({
                    key: country.mandatory 
                        ? Yup.string()
                            .required(`${country.common_name} key is required`)
                            .min(2, `${country.common_name} key must be at least 2 characters long`)
                        : Yup.string(),

                    fallback: country.mandatory 
                        ? Yup.string()
                            .required(`${country.common_name} fallback is required`)
                            .min(2, `${country.common_name} fallback must be at least 2 characters long`)
                        : Yup.string(),
                    translation: country.mandatory 
                        ? Yup.string()
                            .required(`${country.common_name} translation is required`)
                            .min(2, `${country.common_name} translation must be at least 2 characters long`)
                        : Yup.string()
                });
            }


        });

        return Yup.object().shape({

            translations: Yup.object().shape(
                translationShape
            )

        });
    }

    componentDidMount(): void {
        this.loadData();
    }

    loadData = async () => {
        const countries = (await CountriesAPI.getCountries()) ?? [];
        this.setState({ countries: countries });

        // TODO: replace with your real API call, e.g. await TranslationsAPI.getAll()
        const serverResp = await TranslationsAPI.getAdminAll();
        const appTrans: TTranslations = await this.transformServerTranslations(serverResp);
        this.setState({ translations: appTrans });
        // debugger;

        // this.setState({
        //     countries,
        //     selectedCodes: mandatory.length ? mandatory : fields.slice(0, 1),
        //     initialValues: { items: toRows(server, fields) },
        // });
    };

    

    mandatoryCodes = () => {
        return this.state.countries.filter((country: ICountry) => country.mandatory);
    }

    recordId = (t: ITranslation) => `${t.key}|${t.language_id}`;

    // put the form's rows back into the full list of records
    mergeEdits(all: TTranslations, edited: TTranslations): TTranslations {
        const byId = new Map(all.map((t) => [this.recordId(t), t]));

        edited.forEach((t) => {
            const id = this.recordId(t);
            // keep existing records, and new ones only if something was typed
            if (byId.has(id) || (t.translation ?? '').trim() !== '' || (t.isNew && t.key.trim() !== '')) {
                byId.set(id, { ...byId.get(id), ...t });
            }
        });

        // the fallback belongs to the key, so an edited fallback applies to every language
        const fallbackByKey = new Map(edited.map((t) => [t.key, t.fallback]));
        return Array.from(byId.values()).map((t) =>
            fallbackByKey.has(t.key) ? { ...t, fallback: fallbackByKey.get(t.key)! } : t
        );
    }

    // one row per key for one language, empty translation where it doesn't exist yet
    rowsForLanguage(all: TTranslations, langId: string): TTranslations {
        const byKey = new Map<string, ITranslation>();
        all.forEach((t) => {
            if (String(t.language_id) === langId) {
                byKey.set(t.key, { ...t, language_id: langId, isNew: false });
            } else if (!byKey.has(t.key)) {
                byKey.set(t.key, { ...t, language_id: langId, translation: '', isNew: false });
            }
        });
        return Array.from(byKey.values());
    }

    // toggleLanguage = (country: ICountry) => {
    //     // if(country.mandatory)
    //     //     return;
    //     this.setState((prev) => { 
    //         selectedCodes: prev.selectedCodes.includes(country.language?.code as string)
    //             ? prev.selectedCodes.filter((c) => c !== country.language?.code)
    //             : [...prev.selectedCodes, country.language?.code]
    //      });
    //      console.log('HERE');
    //      // find translations for current language
    //      let translationsForLanguage: TTranslations = [];
    //      this.state.translations.map((translation: ITranslation) => {
    //         if(translation.language_id == country.language?.id)
    //             translationsForLanguage.push(translation);
    //         // put translation even if it not exists for that language
    //         else {
    //             let langId = country.language?.id?.toString() as string;
    //             // langId = langId as string;
    //             translationsForLanguage.push({
    //                 language_id: langId,
    //                 key: translation.key,
    //                 translation: '',
    //                 fallback: translation.fallback,
    //                 type: translation.type
    //             })
    //         }
    //      });
    //     //  debugger;

    //      this.setState({ selectedLanguageTranslations: translationsForLanguage });
    // } 

    // NOT IN USE RN
    
    toggleLanguage = (country: ICountry) => {
        const formik = this.formikRef.current;
        const merged = this.mergeEdits(this.state.translations, formik?.values.translations ?? []);

        this.setState((prev) => ({
            translations: merged,
            selectedCountry: country,
            selectedLanguageTranslations: this.rowsForLanguage(merged, String(country.language?.id ?? '')),
            pendingChanges: prev.pendingChanges || !!formik?.dirty,
        }));
    };
    renderLanguageSwitcher = () => {
        const mandatory = this.mandatoryCodes;

        return (
            <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1, mb: 2 }}>
                <Typography
                    variant="caption"
                    sx={{ textTransform: "uppercase", color: "text.secondary", mr: 0.5 }}
                >
                    Languages
                </Typography>

                {this.state.countries.map((country: ICountry) => {
                    if(!country.mandatory)
                        return;
                    const isMandatory = country.mandatory;
                    const checked = this.state.selectedCodes.includes(country.language?.code as string);
                    const label = `${country.flag ? `${country.flag} ` : ""}${country.language?.code.toUpperCase()}`;

                    const chip = (
                        <Chip
                            label={label}
                            size="small"
                            color={checked ? "primary" : "default"}
                            variant={checked ? "filled" : "outlined"}
                            icon={isMandatory ? <MdLock fontSize="small" /> : undefined}
                            onClick={ () => {
                                this.toggleLanguage(country)
                            }
                            }
                            aria-pressed={checked}
                        />
                    );

                    return isMandatory ? (
                        <Tooltip key={country.language?.id} title="Required language, always shown">
                            <span>{chip}</span>
                        </Tooltip>
                    ) : (
                        <React.Fragment key={country.language?.id}>{chip}</React.Fragment>
                    );
                })}
            </Box>
        );
    };

    renderInput = (name: string, formik: FormikProps<{translations: TTranslations}>, placeholder?: string, value?: string) => {
        const error = getIn(formik.errors, name);
        const invalid = !!error && formik.submitCount > 0;

        return (
            <>
                <Field
                    id={name}
                    name={name}
                    size="sm"
                    placeholder={placeholder}
                    // isInvalid={invalid}
                    // value={value}
                    className="form-control"
                />
                {invalid && (
                    <span className="d-block text-error">
                        {error}
                    </span>
                )}
            </>
        );
    };

    render(): React.ReactNode {
        const visible = this.state.countries.filter(({ language }) => this.state.selectedCodes.includes(language?.code as string));
        return (
            <div className="form-page">
                <Formik
                        initialValues={ {translations: this.state.selectedLanguageTranslations || []} }
                        validationSchema={this.getFormSchema()}
                        onSubmit={this.onSubmit}
                        innerRef={this.formikRef}
                        validateOnMount={false}   // IMPORTANT: Don't validate on load
                        validateOnBlur={false}    // IMPORTANT: Don't validate when clicking away
                        validateOnChange={false}  // IMPORTANT: Don't validate while typing
                        enableReinitialize={true}
                    >
                        {(formik) => (
                            <Form encType="multipart/form-data" className="modal-form-content">
                                <div className="settings-page page">
                                    <div className="main-content p-5 container flex-column">
                                        <div className="w-12 d-flex justify-content-between">
                                            <h4>Translations</h4>
                                        </div>
                                        <Paper elevation={2} sx={{ p: 2, mt: 2, borderRadius: 2 }}>
                                            <Box
                                                sx={{
                                                    flexGrow: 1,
                                                    bgColor: 'background.paper',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    textAlign: 'center',
                                                    alignItems: 'center',
                                                    gap: 3,
                                                    minHeight: 450
                                                }}
                                            >
                                                {/* {this.renderLanguageSwitcher()} */}
                                                <div className="col-md-7 p-5">
                                                    <div className="col-12 category-translations">
                                                        {this.state.countries.map((country) => {
                                                            if(country.mandatory)
                                                                return(
                                                                    <span 
                                                                        key={country.id}
                                                                        className={"translation-item " + ((this.state.selectedCountry.id == country.id) ? 'active' : '')}
                                                                        onClick={() => {this.setState({ selectedCountry: country }); this.toggleLanguage(country) }} 
                                                                        title={country.common_name}  
                                                                        style={{width: 40}} 
                                                                    >
                                                                        <img 
                                                                            src={country.flag_png} 
                                                                            width={40}
                                                                        /> &nbsp;
                                                                    </span>
                                                                )
                                                        })}
                                                    </div>
                                                </div>
                                                <div className="col-md-8 p-5">
                                                     <FieldArray name="translations">
                                                         {(helpers) => (
                                                             <>
                                                                 <Table className="align-middle mb-3">
                                                                     <thead className="table-light">
                                                                         <tr>
                                                                             <th style={{ minWidth: 180 }}>Key</th>
                                                                             <th style={{ minWidth: 200 }}>Fallback</th>
                                                                             <th key={this.state.selectedCountry?.language?.code} style={{ minWidth: 200}}>Translation</th>
                                                                             {/* {visible.map((country: ICountry ) => (
                                                                                 <th key={country.language?.code} style={{ minWidth: 200 }}>
                                                                                     {country.flag ? `${country.flag} ` : ""}
                                                                                     {country.common_name ?? country.language?.code.toUpperCase()}
                                                                                     {country.mandatory && <span className="text-danger"> *</span>}
                                                                                 </th>
                                                                             ))} */}
                                                                             <th style={{ width: 48 }} />
                                                                         </tr>
                                                                     </thead>
                                                                     <tbody>
                                                                         {formik.values.translations.length === 0 ? (
                                                                             <tr>
                                                                                 <td
                                                                                     colSpan={3 + visible.length}
                                                                                     className="text-center text-body-secondary fst-italic py-4"
                                                                                 >
                                                                                     No translation keys yet.
                                                                                 </td>
                                                                             </tr>
                                                                         ) : (
                                                                             formik.values.translations.map((row, i) => (
                                                                                 <tr key={i}>
                                                                                    {/* <p>{JSON.stringify(row)}</p> */}
                                                                                     {/* 1. key: read-only for saved rows, editable for new ones */}
                                                                                     <td>
                                                                                         {row.isNew ? (
                                                                                             this.renderInput(`translations.${i}.key`, formik, "e.g. menu.title")
                                                                                         ) : (
                                                                                             <code className="text-break">{row.key}</code>
                                                                                         )}
                                                                                     </td>
         
                                                                                     {/* 2. fallback */}
                                                                                     {/* <td>{this.renderInput(`items.${i}.fallback`, formik, "Fallback text", row.fallback)}</td> */}
                                                                                     <td>
                                                                                        <div className="form-group">
                                                                                        <Field 
                                                                                            id={`translations.${i}.fallback`}
                                                                                            name={`translations.${i}.fallback`}
                                                                                            className="form-control"
                                                                                            // value={row.fallback}
                                                                                        />
                                                                                        </div>

                                                                                     </td>

                                                                                     {/* 3. translation */}
                                                                                     <td>{this.renderInput(`translations.${i}.translation`, formik, "Fallback text", row.translation)}</td>
         
                                                                                     {/* 3. translation per selected language */}
                                                                                     {/* {visible.map((country: ICountry) => (
                                                                                         <td key={country.language?.code}>
                                                                                             {this.renderInput(
                                                                                                 `items.${i}.translations.${country.language?.code}`,
                                                                                                 formik,
                                                                                                 row.fallback || undefined
                                                                                             )}
                                                                                         </td>
                                                                                     ))} */}
         
                                                                                     <td className="text-center">
                                                                                         {row.isNew && (
                                                                                             <Button
                                                                                                //  variant="link"
                                                                                                //  size="sm"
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
                                                                    {AppHelper.isAdmin() &&
                                                                        <Button
                                                                            className="mb-4"
                                                                            variant="outlined"
                                                                            size="small"
                                                                            startIcon={<FaPlus />}
                                                                            disabled={!this.state.selectedCountry.language?.id}
                                                                            onClick={() =>
                                                                                helpers.push({
                                                                                    key: '',
                                                                                    fallback: '',
                                                                                    translation: '',
                                                                                    language_id: String(this.state.selectedCountry.language?.id),
                                                                                    type: 0,
                                                                                    company_id: Store.getState().app.defaultCompany?.id,
                                                                                    isNew: true,
                                                                                })
                                                                            }
                                                                        >
                                                                            Add key
                                                                        </Button>
                                                                    }
                                                             </>
                                                         )}
                                                     </FieldArray>
                                                    <div>
                                                        {Object.keys(formik.errors).length > 0 && (
                                                            <div className="alert alert-danger mt-3" role="alert">
                                                                <h5 className="alert-heading font-weight-bold mb-2">Please fix the following errors:</h5>
                                                                <ul className="mb-0 pl-3">
                                                                {Object.entries(formik.errors).map(([key, value]) => {
                                                                    // If your errors are nested (like translations.us.name)
                                                                    if (typeof value === 'object' && value !== null) {
                                                                    return Object.entries(value).map(([countryCode, countryErrors]) => {
                                                                        if (typeof countryErrors === 'object' && countryErrors !== null) {
                                                                        return Object.entries(countryErrors).map(([field, message]) => (
                                                                            <li key={`${countryCode}-${field}`} className="mb-1">
                                                                            {String(message)}
                                                                            </li>
                                                                        ));
                                                                        }
                                                                        return null;
                                                                    });
                                                                    }
                                                                    
                                                                    // Fallback for flat root-level errors
                                                                    return <li key={key} className="mb-1">{String(value)}</li>;
                                                                })}
                                                                </ul>
                                                            </div>
                                                            )}
                                                    </div>
                                                    {/* FIXED STICKY FOOTER */}
                                                    <div className="modal-actions-footer">
                                                        <button 
                                                            className="submit btn btn-primary btn-submit-save" 
                                                            disabled={formik.isSubmitting || !(formik.dirty || this.state.pendingChanges)}
                                                        >
                                                            <FaSave />
                                                        </button>
                                                    </div>
                                                </div>
                                            </Box>
                                        </Paper>
                                    </div>
                                </div>
                            </Form>
                        )}
                        
                    </Formik>
                Translations
            </div>
        )
    }

    onSubmit = async (values: { translations: TTranslations }) => {
        const all = this.mergeEdits(this.state.translations, values.translations);
        // await TranslationsAPI.upsert(all);
        this.setState({ translations: all, pendingChanges: false });

        const data: TServerUpdatePost = {
            translations: all,
            company_id: Store.getState().app.defaultCompany?.id
        }

        // send translatios to api
        const success = await TranslationsAPI.update(data);
        if(success) {
            showToast.success('Translations updated successfully!');
            loadTranslations();
        } else {
            showToast.error('Cannot update translations!');
        }
    };

    transformServerTranslations = (data: TServerTranslations): TTranslations => {
        let translations: TTranslations = [];
        data.translations.forEach((translation: IServerTranslation) => {
            let singleTrans: ITranslation = {
                key: translation.key,
                fallback: translation.fallback,
                translation: translation.translation,
                company_id: Store.getState().app.defaultCompany?.id,
                language_id: translation.language?.id as string,
                type: translation.type,
                isNew: false
            }
            translations.push(singleTrans);
        });
        // this.setState({ translations: translations });
        return translations;
    }
}

// flat server list -> one row per key, with a translation per language
// function toRows(server: IServerTranslation[], fields: string[]): ITranslationRow[] {
//     const byKey = new Map<string, ITranslationRow>();

//     (server ?? []).forEach((rec) => {
//         const field = langField(rec.language_id);
//         let row = byKey.get(rec.key);
//         if (!row) {
//             row = {
//                 key: rec.key,
//                 fallback: rec.fallback ?? "",
//                 type: rec.type ?? DEFAULT_TYPE,
//                 company_id: rec.company_id,
//                 translations: Object.fromEntries(fields.map((f) => [f, ""])),
//                 existing: {},
//             };
//             byKey.set(rec.key, row);
//         }
//         if (!row.fallback && rec.fallback) row.fallback = rec.fallback;
//         row.translations[field] = rec.translation ?? "";
//         row.existing[field] = true;
//     });

//     return Array.from(byKey.values()).sort((a, b) => a.key.localeCompare(b.key));
// }

export default Translations;
