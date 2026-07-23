/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import AdminDashboard from './pages/AdminDashboard';
import Auth from './pages/Auth';
import ConsultantApply from './pages/ConsultantApply';
import ConsultantDirectory from './pages/ConsultantDirectory';
import ConsultantWorkspace from './pages/ConsultantWorkspace';
import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Privacy from './pages/Privacy';
import PrivacyCentre from './pages/PrivacyCentre';
import TaxCalculators from './pages/TaxCalculators';
import Home from './pages/Home';
import __Layout from './Layout.jsx';


export const PAGES = {
    "AdminDashboard": AdminDashboard,
    "Auth": Auth,
    "ConsultantApply": ConsultantApply,
    "ConsultantDirectory": ConsultantDirectory,
    "ConsultantWorkspace": ConsultantWorkspace,
    "Landing": Landing,
    "Onboarding": Onboarding,
    "Privacy": Privacy,
    "PrivacyCentre": PrivacyCentre,
    "TaxCalculators": TaxCalculators,
    "Home": Home,
}

export const pagesConfig = {
    mainPage: "Landing",
    Pages: PAGES,
    Layout: __Layout,
};
