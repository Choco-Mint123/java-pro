import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Globe, Menu, X, LogOut, User, ShieldCheck } from "lucide-react";
import { useAuth0 } from "@auth0/auth0-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

interface HeaderProps {
    setView: (view: 'public' | 'admin') => void;
}

const Header = ({ setView }: HeaderProps) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { user, loginWithRedirect, logout } = useAuth0();
    const { t, i18n } = useTranslation();

    const toggleLanguage = () => {
        const newLanguage = i18n.language === "en" ? "ta" : "en";
        i18n.changeLanguage(newLanguage);
    };
    
    const navItems = [
        { label: t('navHome'), action: () => setView('public'), href: "#home" },
        { label: t('navVolunteer'), href: "#volunteer" },
        { label: t('navDashboard'), href: "#dashboard" },
        { label: t('navReport'), href: "#report" },
    ];
    
    const handleAdminClick = () => {
        setView('admin');
        setIsMenuOpen(false);
    };
    
    const handlePublicLinkClick = (action?: () => void, href?: string) => {
        if (action) action();
        if(href) {
            document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
        }
        setIsMenuOpen(false);
    };

    return (
        <header className="bg-background/95 backdrop-blur-sm border-b border-border fixed top-0 left-0 right-0 z-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div 
                        className="flex items-center space-x-2 cursor-pointer"
                        onClick={() => handlePublicLinkClick(() => setView('public'))}
                    >
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                            <span className="text-primary-foreground font-bold text-sm">CR</span>
                        </div>
                        <span className="font-bold text-lg text-foreground hidden sm:block">
                            {t('portalName')}
                        </span>
                    </div>

                    <nav className="hidden md:flex items-center space-x-6">
                        {navItems.map((item) => (
                            <a key={item.label} href={item.href}
                                onClick={(e) => { e.preventDefault(); handlePublicLinkClick(item.action, item.href); }}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {item.label}
                            </a>
                        ))}
                        {user && (
                            <Button variant="ghost" onClick={handleAdminClick} className="flex items-center space-x-1 text-primary">
                                <ShieldCheck className="w-4 h-4" />
                                <span>{t('admin')}</span>
                            </Button>
                        )}
                    </nav>

                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" onClick={toggleLanguage} className="flex items-center space-x-1">
                            <Globe className="w-4 h-4" />
                            <span className="text-sm font-medium">
                                {i18n.language === "en" ? "English" : "தமிழ்"}
                            </span>
                        </Button>
                        {user ? (
                            <div className="hidden md:flex items-center space-x-2">
                                <Button variant="outline" size="sm" onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })} className="flex items-center space-x-1">
                                    <LogOut className="w-4 h-4" />
                                    <span className="text-sm">{t('signOut')}</span>
                                </Button>
                            </div>
                        ) : (
                            <Button variant="default" size="sm" onClick={() => loginWithRedirect()} className="hidden md:flex">
                                <User className="w-4 h-4 mr-2" />
                                <span className="text-sm">{t('signIn')}</span>
                            </Button>
                        )}
                        <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </Button>
                    </div>
                </div>
                 {isMenuOpen && (
                    <div className="md:hidden border-t border-border">
                    </div>
                 )}
            </div>
        </header>
    );
};

export default Header;