import { createFileRoute, Link } from '@tanstack/react-router';
import { LockKeyhole } from 'lucide-react';
import { AppShell, PageHeading } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { pageMeta } from '@/lib/page-meta';
export const Route = createFileRoute('/admin')({head:()=>pageMeta('Platform management','Restricted HATID KO platform management access.'),component: Admin});
function Admin(){return <AppShell><PageHeading title="Hatid Ko Platform Management" subtitle="Authorized management access only."/><div className="page-empty"><LockKeyhole size={48}/><h2>Management access required</h2><p>Owner wallets, account reviews and platform controls are restricted to authorized administrators.</p><Button asChild><Link to="/auth">Sign in to continue</Link></Button></div></AppShell>;}