import React from "react";
import { Tabs, Tab, Box, Typography, Paper, CardActionArea, Card} from "@mui/material";
import FastfoodIcon from '@mui/icons-material/Fastfood';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SettingsIcon from '@mui/icons-material/Settings';
import { MdLockOutline, MdNotificationsNone, MdPalette, MdPerson } from "react-icons/md";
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

const SAFE_URL = /^(https?:\/\/|\/)[^\s"'()\\]+$/;
const COLOR = /^#[0-9a-fA-F]{3,8}$/;


interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const PRESET_BACKGROUNDS: BackgroundOption[] = [
    { id: 'plain', label: 'Plain', kind: 'tile', src: '', tileSize: 0, color: '#f4f5f8' },
    { id: 'dots', label: 'Dots', kind: 'tile', src: '/icons/dots.png', tileSize: 80, color: '#f4f5f8' },
    { id: 'waves', label: 'Waves', kind: 'tile', src: '/icons/waves.png', tileSize: 120, color: '#e8f6f4' },
    { id: 'pale', label: 'Pale', kind: 'tile', src: '/icons/pale-gray_100.jpg', tileSize: 100 , color: '#e8f6f4' },
    { id: 'floor', label: 'Floor', kind: 'tile', src: '/icons/floor.png', tileSize: 10 , color: '#fff' },
];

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
    selectedMenuItemsGrid: MenuItemAppearanceGridType;
    selectedMenuItemsAppearance: MenuItemAppearanceType;
    selectedOrderCardButtonStyle: OrderCardButtonStyle
    currentSettings: TCompanySettings;
    bigBackgroundUrl: string;
    appBackground: string;
};

export const appBackgroundSchema = Yup.object({
    id: Yup.string()
        .oneOf(BACKGROUND_IDS, 'Unknown background')
        .required('Select a background'),
    label: Yup.string().max(50).required(),
    kind: Yup.string().oneOf(['tile', 'cover']).required(),
    // empty is fine for the plain tile, but a cover image needs a URL
    src: Yup.string()
        .matches(SAFE_URL, { message: 'Invalid image URL', excludeEmptyString: true })
        .when('kind', {
        is: 'cover',
        then: (schema) => schema.required('Upload an image first'),
        }),

    tileSize: Yup.number().integer().min(0).max(1000)
        .when('kind', {
        is: 'tile',
        then: (schema) => schema.required(),
        }),

    color: Yup.string().matches(COLOR, 'Invalid color'),
}).required();



const settingsValidationSchema = Yup.object().shape({
    menuItemsAppearanceGrid: Yup.string().oneOf(['single', 'double']),
    menuItemsAppearance: Yup.string().oneOf(['clean', 'compact']),
    selectedOrderCardButtonStyle: Yup.string().oneOf(['plus-button', 'bottom-button']),
    appBackground: appBackgroundSchema
})

class Settings extends React.Component<IProps, IState>
{
    private formikRef = React.createRef<FormikProps<TCompanySettings>>();
    constructor(props: IProps) {
        super(props);
        this.state = {
            activeTab: 0,
            selectedMenuItemsGrid: MenuItemAppearanceGridType.Single,
            selectedMenuItemsAppearance: MenuItemAppearanceType.Clean,
            selectedOrderCardButtonStyle: OrderCardButtonStyle.Button,
            currentSettings: {} as TCompanySettings,
            bigBackgroundUrl: '',
            appBackground: '',
        }
    }

    handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        this.setState({ activeTab: newValue })
    }

    setMenuItemsSelectedLayout = (val: MenuItemAppearanceGridType) => {
        this.setState({ selectedMenuItemsGrid: val });
        this.formikRef.current!.setFieldValue('menuItemsAppearanceGrid', val);
        // If single set item to compact
        if(val == MenuItemAppearanceGridType.Double) {
            this.setState({ selectedMenuItemsAppearance: MenuItemAppearanceType.Compact });
            this.formikRef.current!.setFieldValue('menuItemsAppearance', MenuItemAppearanceType.Compact);
        }
    }

    setMenuItemsSelectedType = (val: MenuItemAppearanceType) => {
        this.setState({ selectedMenuItemsAppearance: val });
        this.formikRef.current!.setFieldValue('menuItemsAppearance', val);
        if(val == MenuItemAppearanceType.Clean) {
            // set grid to single
            this.setState({ selectedMenuItemsGrid: MenuItemAppearanceGridType.Single });
            this.formikRef.current!.setFieldValue('menuItemsAppearanceGrid', MenuItemAppearanceGridType.Single);
        }
    }

    setOrderCartButtonStyle = (val: OrderCardButtonStyle) => {
        this.setState({ selectedOrderCardButtonStyle: val });
        this.formikRef.current!.setFieldValue('selectedOrderCardButtonStyle', val);
    }

    // big image slot: the option only exists once the user has one
    getBackgroundOptions = (): BackgroundOption[] => {
    const { bigBackgroundUrl } = this.state;
    if (!bigBackgroundUrl) return PRESET_BACKGROUNDS;

    const custom: BackgroundOption = {
        id: 'custom',
        label: 'My image',
        kind: 'cover',
        src: bigBackgroundUrl,
    };

    return [...PRESET_BACKGROUNDS, custom];
    };

    onSelectBackground = (bg: BackgroundOption) => {
        this.formikRef!.current?.setFieldValue('appBackground', bg);
    };

    componentDidMount(): void {
        this.fetchSettings();
    }
    
    render(): React.ReactNode {
        const currentInitialValues: TCompanySettings = {
            menuItemsAppearanceGrid: this.state.selectedMenuItemsGrid,
            menuItemsAppearance: this.state.selectedMenuItemsAppearance ,
            selectedOrderCardButtonStyle: this.state.selectedOrderCardButtonStyle
        }

        console.log('### FORMIK VALUES: ###');
        // console.log(this.formikRef!.current!.values);
        console.log('### FORMIK VALUES: ###\n\n');
       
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
                            <div className="settings-page page" key={Math.random()}>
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
                                                <Tab icon={<MdPerson />} iconPosition="start" label="Profile" />
                                                <Tab icon={<MdNotificationsNone />} iconPosition="start" label="Notifications" />
                                                <Tab icon={<MdLockOutline />} iconPosition="start" label="Security" />
                                                <Tab icon={<MdPalette />} iconPosition="start" label="Appearance" />
                                                <Tab icon={<MdPalette />} iconPosition="start" label="APP - background" />
                                                <Tab icon={<MdPalette />} iconPosition="start" label="Order Appearance" />
                                                <Tab icon={<MdPalette />} iconPosition="start" label="Item Appearance" />
                                                <Tab icon={<MdPalette />} iconPosition="start" label="Item grid style" />
                                            </Tabs> 

                                            {/* MAIN CONTENT (RIGHT SIDE) */}
                                            <SettingsTabPanel value={this.state.activeTab} index={0}>
                                                <Typography variant="h5" gutterBottom>
                                                    Select Items & Portions
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Here goes your menu item picker and portion selector.
                                                </Typography>
                                            </SettingsTabPanel>

                                            <SettingsTabPanel value={this.state.activeTab} index={1}>
                                                <Typography variant="h5" gutterBottom>
                                                    Combo Summary
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Review your selected combo items here.
                                                </Typography>
                                            </SettingsTabPanel>

                                            <SettingsTabPanel value={this.state.activeTab} index={2}>
                                                <Typography variant="h5" gutterBottom>
                                                    Combo Settings
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Configure pricing discounts and availability rules.
                                                </Typography>
                                            </SettingsTabPanel>
                                            <SettingsTabPanel value={this.state.activeTab} index={3}>
                                                <Typography variant="h5" gutterBottom>
                                                    Appearance settings
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Select theme
                                                </Typography>
                                            </SettingsTabPanel>
                                            
                                            {/* APP BACKGROUND */}
                                            <SettingsTabPanel value={this.state.activeTab} index={4}>
                                            <Typography variant="h5" gutterBottom>App Background</Typography>
                                            <Typography color="text.secondary" sx={{ mb: 2 }}>Select app background</Typography>

                                            <div className="row g-3 max-w-2xl">
                                                {this.getBackgroundOptions().map((bg) => {
                                                    const selected = values.appBackground?.id === bg.id;
                                                    return (
                                                        <div className="col-6 col-md-4" key={bg.id}>
                                                        <Card variant="outlined" sx={{ borderWidth: 2, borderColor: selected ? 'primary.main' : 'divider' }}>
                                                            <CardActionArea onClick={() => this.onSelectBackground(bg)} aria-pressed={selected}>
                                                            <Box sx={{ height: 90, background: AppHelper.backgroundToCss(bg) }} />
                                                            <Typography variant="body2" sx={{ p: 1 }}>{bg.label}</Typography>
                                                            </CardActionArea>
                                                        </Card>
                                                        </div>
                                                    );
                                                })}

                                                {/* Reserved for the big background, enabled later */}
                                                <div className="col-6 col-md-4">
                                                <Card variant="outlined" sx={{ borderStyle: 'dashed', borderWidth: 2, opacity: 0.6 }}>
                                                    <CardActionArea disabled>
                                                    <Box sx={{ height: 90, display: 'grid', placeItems: 'center', fontSize: 32 }}>+</Box>
                                                    <Typography variant="body2" sx={{ p: 1 }}>Your own image (soon)</Typography>
                                                    </CardActionArea>
                                                </Card>
                                                </div>
                                            </div>
                                            </SettingsTabPanel>

                                            {/* ORDER APEARANCE - Order Appearance */}
                                            <SettingsTabPanel value={this.state.activeTab} index={5}>
                                                <Typography variant="h5" gutterBottom>
                                                    Order Appearance settings (add to card style)
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Select 
                                                </Typography>
                                                <div className="row g-3 max-w-2xl">
                                                        {/* Option 1: Single Column Layout Card */}
                                                        <div className="col-12 col-md-6">
                                                            <div
                                                                className={`card h-100 cursor-pointer border-2 transition-all ${
                                                                this.state.selectedOrderCardButtonStyle === OrderCardButtonStyle.Compact
                                                                    ? 'border-primary bg-primary bg-opacity-10'
                                                                    : 'border-light-subtle bg-white'
                                                                }`}
                                                                style={{ cursor: 'pointer', borderRadius: '12px' }}
                                                                onClick={() => this.setOrderCartButtonStyle(OrderCardButtonStyle.Compact)}
                                                            >
                                                                <div className="card-body p-3">
                                                                    {/* Radio Header */}
                                                                    <div className="form-check d-flex align-items-center gap-2 mb-3">
                                                                        <input
                                                                        className="form-check-input mt-0"
                                                                        type="radio"
                                                                        name="orderButtonAppearance"
                                                                        id={OrderCardButtonStyle.Compact}
                                                                        checked={this.state.selectedOrderCardButtonStyle === OrderCardButtonStyle.Compact}
                                                                        onChange={() => this.setOrderCartButtonStyle(OrderCardButtonStyle.Compact)}
                                                                        />
                                                                        <label
                                                                        className="form-check-label fw-semibold text-dark cursor-pointer"
                                                                        htmlFor="layoutSingle"
                                                                        >
                                                                            + Button over image
                                                                        </label>
                                                                    </div>

                                                                    {/* Wireframe Skeleton Preview */}
                                                                    {/* <div className="card border-0 shadow-sm rounded-4 overflow-hidden" style={{ width: "200px" }}> */}
                                                                    <div
                                                                        className="bg-light p-3 rounded-3 border d-flex flex-column gap-2"
                                                                        style={{ width: "200px" }}
                                                                    >
                                                                        {/* Image area */}
                                                                        <div className="position-relative bg-light placeholder-glow" style={{ aspectRatio: "4 / 3" }}>
                                                                            <span
                                                                                className="placeholder w-100 h-100 d-block"
                                                                                style={{ position: "absolute", inset: 0, borderRadius: 0 }}
                                                                            ></span>
                                                            
                                                                            {/* Floating "+" button placeholder */}
                                                                            <span
                                                                                className="placeholder rounded-circle position-absolute bg-primary opacity-50"
                                                                                style={{ width: "36px", height: "36px", bottom: "10px", right: "10px", textAlign: 'center'}}
                                                                            >
                                                                                <p style={{position: 'absolute', transform: 'translate(-50%, -50%)', top: '50%', left: '50%'}}>+</p>
                                                                            </span>
                                                                        </div>
                                                            
                                                                        {/* Details */}
                                                                        <div className="card-body p-3 placeholder-glow">
                                                                            <span className="placeholder col-8 mb-2 d-block rounded" style={{ height: "16px" }}></span>
                                                                            <span className="placeholder col-10 mb-1 d-block rounded" style={{ height: "12px" }}></span>
                                                                            {/* <span className="placeholder col-6 d-block rounded" style={{ height: "12px" }}></span> */}
                                                                            {/* <span className="placeholder col-4 mt-2 d-block rounded" style={{ height: "18px" }}></span> */}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Option 2: Two Columns Layout Card */}
                                                        <div className="col-12 col-md-6">
                                                        <div
                                                            className={`card h-100 cursor-pointer border-2 transition-all ${
                                                            this.state.selectedOrderCardButtonStyle === OrderCardButtonStyle.Button
                                                                ? 'border-primary bg-primary bg-opacity-10'
                                                                : 'border-light-subtle bg-white'
                                                            }`}
                                                            style={{ cursor: 'pointer', borderRadius: '12px' }}
                                                            onClick={() => this.setOrderCartButtonStyle(OrderCardButtonStyle.Button)}
                                                        >
                                                            <div className="card-body p-3">
                                                                {/* Radio Header */}
                                                                <div className="form-check d-flex align-items-center gap-2 mb-3">
                                                                    <input
                                                                    className="form-check-input mt-0"
                                                                    type="radio"
                                                                    name="orderButtonAppearance"
                                                                    id={OrderCardButtonStyle.Button}
                                                                    checked={this.state.selectedOrderCardButtonStyle === OrderCardButtonStyle.Button}
                                                                    onChange={() => this.setOrderCartButtonStyle(OrderCardButtonStyle.Button)}
                                                                    />
                                                                    <label
                                                                    className="form-check-label fw-semibold text-dark cursor-pointer"
                                                                    htmlFor="orderButton"
                                                                    >
                                                                        Order button under title and description
                                                                    </label>
                                                                </div>

                                                                <div className="card border-0 shadow-sm rounded-4 overflow-hidden" style={{ width: "200px" }}>
                                                                    {/* Image area */}
                                                                    <div className="bg-light placeholder-glow" style={{ aspectRatio: "4 / 3" }}>
                                                                        <span className="placeholder w-100 h-100 d-block" style={{ borderRadius: 0 }}></span>
                                                                    </div>
                                                        
                                                                    {/* Details */}
                                                                    <div className="card-body p-3 pb-0 placeholder-glow">
                                                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                                                            <span className="placeholder col-6 rounded" style={{ height: "18px" }}></span>
                                                                            <span className="placeholder col-3 rounded" style={{ height: "18px" }}></span>
                                                                        </div>
                                                                        {/* <span className="placeholder col-9 mb-1 d-block rounded" style={{ height: "12px" }}></span>
                                                                        <span className="placeholder col-7 d-block rounded" style={{ height: "12px" }}></span> */}
                                                                    </div>
                                                        
                                                                    {/* Button below description */}
                                                                    <div className="p-3 pt-2 placeholder-glow">
                                                                        <span
                                                                            className="placeholder d-block w-100 rounded-3 bg-primary"
                                                                            style={{ height: "27px", position: 'relative' }}
                                                                        >
                                                                            <p style={{position: 'absolute', transform: 'translate(-50%, -50%)', top: '50%', left: '50%'}}> Add to cart</p>
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        </div>
                                                </div>
                                            </SettingsTabPanel>

                                            {/* MENUITEMS CARD STYLES */}
                                            <SettingsTabPanel value={this.state.activeTab} index={6}>
                                                <Typography variant="h5" gutterBottom>
                                                    Item Appearance
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Select menuitems appearance
                                                </Typography>
                                                <Typography color="warning">
                                                    Note: Clean way will set grid style to single column
                                                </Typography>
                                                <div className="row g-3 max-w-2xl">
                                                        {/* Option 1: Single Column Layout Card */}
                                                        <div className="col-12 col-md-6">
                                                        <div
                                                            className={`card h-100 cursor-pointer border-2 transition-all ${
                                                            this.state.selectedMenuItemsAppearance === MenuItemAppearanceType.Clean
                                                                ? 'border-primary bg-primary bg-opacity-10'
                                                                : 'border-light-subtle bg-white'
                                                            }`}
                                                            style={{ cursor: 'pointer', borderRadius: '12px' }}
                                                            onClick={() => this.setMenuItemsSelectedType(MenuItemAppearanceType.Clean)}
                                                        >
                                                            <div className="card-body p-3">
                                                                {/* Radio Header */}
                                                                <div className="form-check d-flex align-items-center gap-2 mb-3">
                                                                    <input
                                                                    className="form-check-input mt-0"
                                                                    type="radio"
                                                                    name="layoutAppearance"
                                                                    id="layoutSingle"
                                                                    checked={this.state.selectedMenuItemsAppearance === MenuItemAppearanceType.Clean}
                                                                    onChange={() => this.setMenuItemsSelectedType(MenuItemAppearanceType.Clean)}
                                                                    />
                                                                    <label
                                                                    className="form-check-label fw-semibold text-dark cursor-pointer"
                                                                    htmlFor="layoutSingle"
                                                                    >
                                                                    Clean way (List)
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
                                                            this.state.selectedMenuItemsAppearance === MenuItemAppearanceType.Compact
                                                                ? 'border-primary bg-primary bg-opacity-10'
                                                                : 'border-light-subtle bg-white'
                                                            }`}
                                                            style={{ cursor: 'pointer', borderRadius: '12px' }}
                                                            onClick={() => this.setMenuItemsSelectedType(MenuItemAppearanceType.Compact)}
                                                        >
                                                            <div className="card-body p-3">
                                                            {/* Radio Header */}
                                                            <div className="form-check d-flex align-items-center gap-2 mb-3">
                                                                <input
                                                                className="form-check-input mt-0"
                                                                type="radio"
                                                                name="layoutAppearance"
                                                                id="layoutDouble"
                                                                checked={this.state.selectedMenuItemsAppearance === MenuItemAppearanceType.Compact}
                                                                onChange={() => this.setMenuItemsSelectedType(MenuItemAppearanceType.Compact)}
                                                                />
                                                                <label
                                                                className="form-check-label fw-semibold text-dark cursor-pointer"
                                                                htmlFor="layoutDouble"
                                                                >
                                                                Compact way (Cards)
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
                                            </SettingsTabPanel>

                                            {/* ONE OR TWO COLUMN MENUITEMS LAYOUT */}
                                            <SettingsTabPanel value={this.state.activeTab} index={7}>
                                                <Typography variant="h5" gutterBottom>
                                                    Appearance settings
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Select items grid type
                                                </Typography>
                                                <Typography color="warning">
                                                    Note: Setting appearance to two column, will make card compact way!
                                                </Typography>
                                                <div className="row g-3 max-w-2xl">
                                                        {/* Option 1: Single Column Layout Card */}
                                                        <div className="col-12 col-md-6">
                                                        <div
                                                            className={`card h-100 cursor-pointer border-2 transition-all ${
                                                            this.state.selectedMenuItemsGrid === MenuItemAppearanceGridType.Single
                                                                ? 'border-primary bg-primary bg-opacity-10'
                                                                : 'border-light-subtle bg-white'
                                                            }`}
                                                            style={{ cursor: 'pointer', borderRadius: '12px' }}
                                                            onClick={() => this.setMenuItemsSelectedLayout(MenuItemAppearanceGridType.Single)}
                                                        >
                                                            <div className="card-body p-3">
                                                            {/* Radio Header */}
                                                            <div className="form-check d-flex align-items-center gap-2 mb-3">
                                                                <input
                                                                className="form-check-input mt-0"
                                                                type="radio"
                                                                name="layoutAppearance"
                                                                id="layoutSingle"
                                                                checked={this.state.selectedMenuItemsGrid === MenuItemAppearanceGridType.Single}
                                                                onChange={() => this.setMenuItemsSelectedLayout(MenuItemAppearanceGridType.Single)}
                                                                />
                                                                <label
                                                                className="form-check-label fw-semibold text-dark cursor-pointer"
                                                                htmlFor="layoutSingle"
                                                                >
                                                                Single Column (1 per row)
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
                                                            this.state.selectedMenuItemsGrid === MenuItemAppearanceGridType.Double
                                                                ? 'border-primary bg-primary bg-opacity-10'
                                                                : 'border-light-subtle bg-white'
                                                            }`}
                                                            style={{ cursor: 'pointer', borderRadius: '12px' }}
                                                            onClick={() => this.setMenuItemsSelectedLayout(MenuItemAppearanceGridType.Double)}
                                                        >
                                                            <div className="card-body p-3">
                                                            {/* Radio Header */}
                                                            <div className="form-check d-flex align-items-center gap-2 mb-3">
                                                                <input
                                                                className="form-check-input mt-0"
                                                                type="radio"
                                                                name="layoutAppearance"
                                                                id="layoutDouble"
                                                                checked={this.state.selectedMenuItemsGrid === MenuItemAppearanceGridType.Double}
                                                                onChange={() => this.setMenuItemsSelectedLayout(MenuItemAppearanceGridType.Double)}
                                                                />
                                                                <label
                                                                className="form-check-label fw-semibold text-dark cursor-pointer"
                                                                htmlFor="layoutDouble"
                                                                >
                                                                Two Columns (2 per row)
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
        let data: TCompanySettings = {
            menuItemsAppearanceGrid: event.menuItemsAppearanceGrid || '',
            menuItemsAppearance: event.menuItemsAppearance,
            selectedOrderCardButtonStyle: event.selectedOrderCardButtonStyle,
            appBackground: event.appBackground
        }

        Store.dispatch(enableLoading({}));
        const response: ICompanySettingsAPIResponseType = await SettingsAPI.saveCompanySettings(data);
        setTimeout(() => {
            Store.dispatch(disableLoading({}));
        }, 500);

        // if modal is case
        if(response && response.success == true)  {
            const responseData = response.settings;
            showToast.success('Settings saved successfully!');
        }else {
            showToast.error('Cannot save settings!');
        }
    }

    fetchSettings = async() => {
        let response = await SettingsAPI.getSettings();
        if(response && response.success) {
            const settings = response.settings as TCompanySettings;
            this.setState({ currentSettings: settings })
            // adjustments for menuitems appearance settings
            if(settings.menuItemsAppearance) {
                this.setState({ selectedMenuItemsAppearance: settings.menuItemsAppearance });
                this.formikRef!.current?.setFieldValue("menuItemsAppearance", settings.menuItemsAppearance);
            }else {
                 this.formikRef!.current?.setFieldValue("menuItemsAppearance", MenuItemAppearanceType.Clean);
            }
            if(settings.menuItemsAppearanceGrid) {
                this.setState({ selectedMenuItemsGrid: settings.menuItemsAppearanceGrid });
                this.formikRef!.current?.setFieldValue("menuItemsAppearanceGrid", settings.menuItemsAppearanceGrid);
            }else {
                this.formikRef!.current?.setFieldValue("menuItemAppearanceGrid", MenuItemAppearanceGridType.Single);
            }

            if(settings.selectedOrderCardButtonStyle) {
                this.setState({ selectedOrderCardButtonStyle: settings.selectedOrderCardButtonStyle });
                this.formikRef!.current?.setFieldValue("selectedOrderCardButtonStyle", settings.selectedOrderCardButtonStyle);  
            }else {
                this.formikRef!.current?.setFieldValue("selectedOrderCardButtonStyle", OrderCardButtonStyle.Compact);  
            }

            if(settings.appBackground) {
                this.formikRef!.current?.setFieldValue("appBackground", settings.appBackground);
            }
        }
    }
}

export default Settings;