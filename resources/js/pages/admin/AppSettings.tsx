import React from "react";
import { Tabs, Tab, Box, Typography, Paper, CardActionArea, Card} from "@mui/material";
import FastfoodIcon from '@mui/icons-material/Fastfood';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SettingsIcon from '@mui/icons-material/Settings';
import { MdLockOutline, MdNotificationsNone, MdPalette, MdPerson, MdSwapHoriz } from "react-icons/md";
import { FaSave } from "react-icons/fa";
import * as Yup from "yup";
import { 
    ICompanySettingsAPIResponseType, 
    MenuItemAppearanceType, 
    TCompanySettings,
    MenuItemAppearanceGridType, 
    OrderCardButtonStyle,
    BackgroundOption,
    BACKGROUND_PRESET_ID,
    BACKGROUND_IDS
} from "@/types/TCompanySettings";
import { Form, Formik, FormikProps } from "formik";

import "../../../sass/settings.scss"
import { disableLoading, enableLoading } from "@/reducers/appSlice";
import { Store } from "@/reducers/Store";
import SettingsAPI from "@/api/SettingsAPI";
import { showToast } from "@/helpers/Toast";
import AppHelper from "@/helpers/AppHelper";
import { IAppSettingsResponseType, TAppSettings } from "@/types/TAppSettings";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

// Helper component to display content for active tab
function SettingsTabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;
    return (
        <div
        role="tabpanel"
        hidden={value !== index}
        id={`settings-tabpanel-${index}`}
        aria-labelledby={`settings-tab-${index}`}
        {...other}
        style={{ width: '100%' }}
        >
        {value === index && (
            <Box sx={{ p: { xs: 2, md: 4 } }}>
            {children}
            </Box>
        )}
        </div>
    );
}




interface IProps {
};
interface IState {
    activeTab: number;
    currentSettings: TAppSettings;
};



const settingsValidationSchema = Yup.object().shape({
    isWebSocketEnabled: Yup.boolean().required()
})

class AppSettings extends React.Component<IProps, IState>
{
    private formikRef = React.createRef<FormikProps<TAppSettings>>();
    constructor(props: IProps) {
        super(props);
        this.state = {
            activeTab: 0,
            currentSettings: {} as TAppSettings,
        }
    }

    handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        this.setState({ activeTab: newValue })
    }

    componentDidMount(): void {
        this.fetchSettings();
    }

    setIsWebSocketEnabled = (val: boolean) => {
        // this.setState((prevState) => ({
        //     currentSettings: {
        //         ...prevState.currentSettings,
        //         isWebSocketEnabled: val
        //     }
        // }))

        this.formikRef.current!.setFieldValue('isWebSocketEnabled', val);

        // let settings = {
        //     ...settings,
            
        // }
    }

    getIsWebSocketEnabledSettingsRow = (values: TAppSettings) => {
        let v = values;
        if(v.isWebSocketEnabled == true) {
            console.log('WEBSOCKET ENABLED TRUEE')
        }

        if(v.isWebSocketEnabled == false) {
            console.log('WEBSOCKET ENABLED FALSEE')
        }
        return (
            <div className="row g-3 max-w-2xl">
                    {/* Option 1: Single Column Layout Card */}
                    <div className="col-12 col-md-6">
                    <div
                        className={`card h-100 cursor-pointer border-2 transition-all ${
                        values.isWebSocketEnabled == true
                            ? 'border-primary bg-primary bg-opacity-10'
                            : 'border-light-subtle bg-white'
                        }`}
                        style={{ cursor: 'pointer', borderRadius: '12px' }}
                        onClick={() => this.setIsWebSocketEnabled(true)}
                    >
                        <div className="card-body p-3">
                        {/* Radio Header */}
                        <div className="form-check d-flex align-items-center gap-2 mb-3">
                            <input
                            className="form-check-input mt-0"
                            type="radio"
                            name="layoutAppearance"
                            id="layoutSingle"
                            checked={values.isWebSocketEnabled == true}
                            onChange={() => this.setIsWebSocketEnabled(true)}
                            />
                            <label
                            className="form-check-label fw-semibold text-dark cursor-pointer"
                            htmlFor="layoutSingle"
                            >
                            Enabled
                            </label>
                        </div>

                        {/* Wireframe Skeleton Preview */}
                        <div
                            className="bg-light p-3 rounded-3 border d-flex flex-column gap-2"
                            style={{ minHeight: '140px' }}
                        >
                            {/* Item Skeleton 1 */}
                            <div className="bg-white border rounded p-2 d-flex align-items-center gap-2 shadow-sm">
                            <div
                                className="bg-secondary bg-opacity-25 rounded"
                                style={{ width: '32px', height: '32px', flexShrink: 0 }}
                            />
                            <div className="w-100">
                                <div
                                className="bg-secondary bg-opacity-25 rounded mb-1"
                                style={{ width: '60%', height: '8px' }}
                                />
                                <div
                                className="bg-secondary bg-opacity-10 rounded"
                                style={{ width: '35%', height: '6px' }}
                                />
                            </div>
                            </div>

                            {/* Item Skeleton 2 */}
                            <div className="bg-white border rounded p-2 d-flex align-items-center gap-2 shadow-sm">
                            <div
                                className="bg-secondary bg-opacity-25 rounded"
                                style={{ width: '32px', height: '32px', flexShrink: 0 }}
                            />
                            <div className="w-100">
                                <div
                                className="bg-secondary bg-opacity-25 rounded mb-1"
                                style={{ width: '70%', height: '8px' }}
                                />
                                <div
                                className="bg-secondary bg-opacity-10 rounded"
                                style={{ width: '40%', height: '6px' }}
                                />
                            </div>
                            </div>
                        </div>
                        </div>
                    </div>
                    </div>

                    {/* Option 2: Two Columns Layout Card */}
                    <div className="col-12 col-md-6">
                    <div
                        className={`card h-100 cursor-pointer border-2 transition-all ${
                        values.isWebSocketEnabled == false
                            ? 'border-primary bg-primary bg-opacity-10'
                            : 'border-light-subtle bg-white'
                        }`}
                        style={{ cursor: 'pointer', borderRadius: '12px' }}
                        onClick={() => this.setIsWebSocketEnabled(false)}
                    >
                        <div className="card-body p-3">
                        {/* Radio Header */}
                        <div className="form-check d-flex align-items-center gap-2 mb-3">
                            <input
                            className="form-check-input mt-0"
                            type="radio"
                            name="layoutAppearance"
                            id="layoutDouble"
                            checked={values.isWebSocketEnabled == false}
                            onChange={() => this.setIsWebSocketEnabled(false)}
                            />
                            <label
                            className="form-check-label fw-semibold text-dark cursor-pointer"
                            htmlFor="layoutDouble"
                            >
                                Disabled
                            </label>
                        </div>

                        {/* Wireframe Skeleton Preview */}
                        <div
                            className="bg-light p-3 rounded-3 border"
                            style={{ minHeight: '140px' }}
                        >
                            <div className="row g-2">
                            {/* Grid Item 1 */}
                            <div className="col-6">
                                <div className="bg-white border rounded p-2 shadow-sm">
                                <div
                                    className="bg-secondary bg-opacity-25 rounded w-100 mb-2"
                                    style={{ height: '36px' }}
                                />
                                <div
                                    className="bg-secondary bg-opacity-25 rounded mb-1"
                                    style={{ width: '80%', height: '7px' }}
                                />
                                <div
                                    className="bg-secondary bg-opacity-10 rounded"
                                    style={{ width: '50%', height: '6px' }}
                                />
                                </div>
                            </div>

                            {/* Grid Item 2 */}
                            <div className="col-6">
                                <div className="bg-white border rounded p-2 shadow-sm">
                                <div
                                    className="bg-secondary bg-opacity-25 rounded w-100 mb-2"
                                    style={{ height: '36px' }}
                                />
                                <div
                                    className="bg-secondary bg-opacity-25 rounded mb-1"
                                    style={{ width: '70%', height: '7px' }}
                                />
                                <div
                                    className="bg-secondary bg-opacity-10 rounded"
                                    style={{ width: '45%', height: '6px' }}
                                />
                                </div>
                            </div>
                            </div>
                        </div>
                        </div>
                    </div>
                    </div>
            </div>
        )
    }
    
    render(): React.ReactNode {
        const currentInitialValues: TAppSettings = {
            isWebSocketEnabled: Boolean(this.state.currentSettings?.isWebSocketEnabled)
        };


        console.log('### CURRENT INITIAL VALUES: ###');
        console.log(JSON.stringify(currentInitialValues));
        console.log('### //CURRENT INITIAL VALUES ###\n\n');
       
        return (
            <div className="form-page">
                <Formik 
                        initialValues={this.state.currentSettings}
                        validationSchema={settingsValidationSchema}
                        onSubmit={this.onSubmit}
                        innerRef={this.formikRef}
                        validateOnMount={false}   // IMPORTANT: Don't validate on load
                        validateOnBlur={false}    // IMPORTANT: Don't validate when clicking away
                        validateOnChange={false}  // IMPORTANT: Don't validate while typing
                        enableReinitialize={true}
                    >
    
                    {({ errors, values, touched, setFieldValue, isSubmitting, isValid, dirty }) => (
                        <Form encType="multipart/form-data" className="modal-form-content">
                            <div className="settings-page page">
                                <div className="main-content p-5 container">
                                    <div className="w-12 d-flex justify-content-between">
                                        <h4>Settings</h4>
                                        {/* <h3>{'Exchange <- ->'}</h3> */}
                                    </div>
                                    <Paper elevation={2} sx={{ p: 2, mt: 2, borderRadius: 2 }}>
                                        <Box
                                            sx={{
                                                flexGrow: 1,
                                                bgColor: 'background.paper',
                                                display: 'flex',
                                                flexDirection: { xs: 'column', md: 'row' },
                                                minHeight: 450
                                            }}
                                        >
                                        <Tabs
                                                orientation="vertical"
                                                variant="scrollable"
                                                value={this.state.activeTab}
                                                onChange={this.handleTabChange}
                                                aria-label="App Settings Tabs"
                                                sx={{
                                                    borderRight: { md: 1 },
                                                    borderBottom: { xs: 1, md: 0 },
                                                    borderColor: 'divider',
                                                    minWidth: 220,
                                                    py: 2,
                                                    '& .MuiTab-root': {
                                                        alignItems: 'center',
                                                        justifyContent: 'flex-start',
                                                        textAlign: 'left',
                                                        minHeight: 48,
                                                        py: 2,
                                                        px: 3,
                                                        fontWeight: 500
                                                    },
                                                }}
                                            >
                                                <Tab icon={<MdSwapHoriz />} iconPosition="start" label="WEB SOCKET" />
                                            </Tabs> 

                                            {/* MAIN CONTENT (RIGHT SIDE) */}
                                            <SettingsTabPanel value={this.state.activeTab} index={0}>
                                                <Typography variant="h5" gutterBottom>
                                                    Websocket enabled?
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Change websocket availability
                                                </Typography>

                                                {this.getIsWebSocketEnabledSettingsRow(values)}

                                            </SettingsTabPanel>

                                        {/* SHOW / HIDE ENTRIES / ERRORS */}
                                        <div className="mb-5 pb-5">
                                            {'Is submitting: ' + isSubmitting}<br />
                                            {'Is valid: ' + isValid} <br />
                                            {'Is dirty: ' + dirty} <br />
                                            <br />
                                            <span>Errors: </span>
                                            <small>{JSON.stringify(errors)}</small>
                                            <br />
                                            <span>Values:</span><br />
                                            {Object.entries(values).map(function(value, key) {
                                                // eslint-disable-next-line
                                                return (<>
                                                    <small>Key: {key}</small><br />
                                                    <small>Value: {JSON.stringify(value)}</small><br />
                                                </>)
                                            })}
                                        </div>

                                        {/* FIXED STICKY FOOTER */}
                                        <div className="modal-actions-footer">
                                            <button 
                                                className="submit btn btn-primary btn-submit-save" 
                                                disabled={isSubmitting || !isValid || !dirty}
                                            >
                                                <FaSave />
                                            </button>
                                        </div>
                                        </Box>    
                                    </Paper>
                                </div>
                            </div>
                        </Form>
                    )}
                
                </Formik>
            </div>

        )
    }

    onSubmit = async(event: any) => {
        let data: TAppSettings = {
            isWebSocketEnabled: event.isWebSocketEnabled
        }

        Store.dispatch(enableLoading({}));
        const response: IAppSettingsResponseType = await SettingsAPI.saveSettings(data);
        setTimeout(() => {
            Store.dispatch(disableLoading({}));
        }, 500);

        // if modal is case
        if(response && response.success == true)  {
            const responseData = response.settings;
            if(response.success && responseData) {
                this.fetchSettings();
            }
            showToast.success('Settings saved successfully!');
        }else {
            showToast.error('Cannot save settings!');
        }
    }

    fetchSettings = async() => {
        let response = await SettingsAPI.getAppSettings();
        if(response && response.success) {
        const rawSettings = response.settings as any;
        const normalizedSettings: TAppSettings = {
            ...rawSettings,
            // Handles true, "true", 1, "1" safely
            isWebSocketEnabled: rawSettings.isWebSocketEnabled === true || 
                                rawSettings.isWebSocketEnabled === 'true' || 
                                rawSettings.isWebSocketEnabled === 1 || 
                                rawSettings.isWebSocketEnabled === '1'
        };
        this.setState({ currentSettings: normalizedSettings });
            // if(settings.isWebSocketEnabled) {
            // this.formikRef.current!.setFieldValue('isWebSocketEnabled', normalizedSettings.isWebSocketEnabled == 'true' ? true : false);
            // }else {
                // this.formikRef.current!.setFieldValue('isWebSocketEnabled', false);
            // }
            // adjustments for menuitems appearance settings
            // if(settings.menuItemsAppearance) {
            //     this.setState({ selectedMenuItemsAppearance: settings.menuItemsAppearance });
            //     this.formikRef!.current?.setFieldValue("menuItemsAppearance", settings.menuItemsAppearance);
            // }
        }
    }
}

export default AppSettings;