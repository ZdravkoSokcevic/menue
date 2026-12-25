import React from "react";
import { useLocation, Location, useNavigate, useParams } from "react-router-dom";

export interface WithRouterProps {
    router: {
        location: Location;
        navigate: ReturnType<typeof useNavigate>;
        params: ReturnType<typeof useParams>;
    }
}

export function withRouter<P extends WithRouterProps>(
    Component: React.ComponentClass<P> | React.ComponentType<P>
) {
    function WrappedComponent(props: Omit<P, keyof WithRouterProps>) {
        const location = useLocation();
        const navigate = useNavigate();
        const params = useParams();
        return (<Component
                {...(props as unknown as P)} 
                router={{ location, navigate, params }} 
        />);
    }

     WrappedComponent.displayName = `withRouter(${Component.displayName ?? Component.name ?? 'Component'})`;

    return WrappedComponent;
}