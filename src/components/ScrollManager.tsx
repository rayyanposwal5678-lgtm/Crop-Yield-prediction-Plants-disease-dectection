import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollManager = () => {
    const location = useLocation();

    useEffect(() => {
        // Always scroll to the top of the page on route change
        window.scrollTo(0, 0);
    }, [location.pathname]);

    return null;
};

export default ScrollManager;
