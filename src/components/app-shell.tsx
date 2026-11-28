import { Link, useLocation } from '@tanstack/react-router';
import { Bike, ShoppingBag, Wallet, Bell, MapPin, CircleHelp, ChevronDown, UserRound } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Brand } from './brand';

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: location => location.pathname });
  const [panel, setPanel] = useState<'notifications' | 'help' | 'role' | null>(null);
  const links = [{ to: '/' as const, title: 'Hatid Express', icon: Bike }, { to: '/mart' as const, title: 'Hatid Mart', icon: ShoppingBag }, { to: '/profile' as const, title: 'Pitaka & Profile', icon: Wallet }];
  return <>
    <header className="app-header"><div className="header-inner">
      <Link to="/" aria-label="HATID KO APPS home"><Brand /></Link>
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(item => <Link key={item.to} to={item.to} className={pathname === item.to ? 'active' : ''}><item.icon size={17}/>{item.title}</Link>)}</nav>
      <div className="flex items-center gap-2"><Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => setPanel('notifications')}><Bell size={19}/></Button><Button variant="outline" className="desktop-signin" onClick={() => setPanel('role')}><UserRound/> Customer <ChevronDown/></Button></div>
    </div></header>
    <main className="app-main">{children}<footer className="app-footer"><span>© 2026 HATID KO APPS · Made for the Philippines</span><div><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms of Service</Link><span className="hidden md:inline">Hatid Ko Platform Management</span></div></footer></main>
    <nav className="bottom-nav" aria-label="Bottom navigation">{links.map(item => <Link key={item.to} to={item.to} className={pathname === item.to ? 'active' : ''}><item.icon/>{item.title}</Link>)}</nav>
    <Button className="help-float" onClick={() => setPanel('help')} aria-label="Customer support"><CircleHelp/><span>Need a hand?</span></Button>
    <Dialog open={panel !== null} onOpenChange={open => { if (!open) setPanel(null); }}><DialogContent className="modal-content">
      <DialogTitle>{panel === 'notifications' ? 'Your notifications' : panel === 'role' ? 'Choose your account' : 'Hatid Ko Support'}</DialogTitle>
      <DialogDescription>{panel === 'notifications' ? 'Booking, wallet and account updates.' : panel === 'role' ? 'One account for everything you need.' : 'Your everyday kasama, whenever you need a hand.'}</DialogDescription>
      {panel === 'notifications' ? <div className="page-empty !py-8"><Bell size={36}/><h2>All caught up</h2><p>Sign in to receive your delivery and account updates.</p><Button asChild><Link to="/auth">Sign in</Link></Button></div> : panel === 'role' ? <div className="form-stack">{['Customer', 'Seller', 'Rider'].map(role => <Button key={role} variant="outline" asChild><Link to="/auth">Continue as {role}</Link></Button>)}<p className="text-xs text-muted-foreground">Seller and rider access requires verification. Management access is restricted.</p></div> : <div className="form-stack"><div className="notice">For account-specific support, sign in to your Hatid Ko account. Never share your password, OTP or complete ID number.</div><Button asChild><Link to="/auth">Sign in for support</Link></Button><Button variant="outline" asChild><Link to="/help">View help center</Link></Button></div>}
    </DialogContent></Dialog>
  </>;
}
export function PageHeading({ title, subtitle, location = false }: { title: string; subtitle: string; location?: boolean }) {
  return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{location && <span className="location flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin size={14} className="text-primary"/>Philippines <ChevronDown size={12}/></span>}</div>;
}