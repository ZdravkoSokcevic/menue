import React from "react";
import LanguageSwitcher from "./LanguageSwitcher";
import { withRouter, WithRouterProps } from "@/helpers/WithRouter";
import { Link, Location, useNavigate, useParams } from "react-router-dom";
import { getPageTitle } from "@/helpers/RouteTitleHelper";
import LoginAPI from '@/api/Login';
import '../../../sass/top-bar.scss';
import UserMenu from "./UserMenu";

interface IProps
{
    location?: Location;
}
type TTopBarProps = IProps & WithRouterProps;

class TopBar extends React.Component<TTopBarProps, Record<never, never>>
{

    logout = async() => {
        try {
            await LoginAPI.logout();   // tells the server to revoke the token
        } catch {
            // even if the server call fails (expired token, offline), log out locally
        }

        // and call resetPrivateEcho() so the WebSocket closes with the old token

        this.props.router.navigate("/login", { replace: true, viewTransition: true });
    }
    render(): React.ReactNode {
        const title = getPageTitle(this.props.router.location.pathname);
        return (
            <header className={`topbar ${this.props.router.location?.pathname == '/login' ? 'd-none-imp' : ''}`}>
                <div className="topbar-left">
                     <h1 className="topbar-title">{title}</h1>
                </div>
                <div className="topbar-right">
                    <LanguageSwitcher />
                    <UserMenu onLogout={this.logout} />
                </div>
            </header>
        )
    }
}

export default withRouter(TopBar);