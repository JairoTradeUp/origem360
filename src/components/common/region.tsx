import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { createIcons, AlertTriangle, ArrowRight, Award, Briefcase, Building2, Check, CheckCircle2, ChevronDown, ChevronRight, ChevronUp, Copy, Download, Eye, FileCheck2, FileDown, FileSpreadsheet, FileText, FolderOpen, GitMerge, History, Info, Loader2, Lock, Network, Orbit, PanelLeftClose, Pencil, Plus, RadioTower, RefreshCw, RotateCcw, ScrollText, Search, ServerCrash, ShieldAlert, ShieldCheck, ShoppingBag, Sparkles, Store, Target, UploadCloud, UserCog, Users, X, XCircle } from 'lucide';

const icons = {
  AlertTriangle,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  Eye,
  FileCheck2,
  FileDown,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GitMerge,
  History,
  Info,
  Loader2,
  Lock,
  Network,
  Orbit,
  PanelLeftClose,
  Pencil,
  Plus,
  RadioTower,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Search,
  ServerCrash,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Target,
  UploadCloud,
  UserCog,
  Users,
  X,
  XCircle
};

const roots = new WeakMap<Element, Root>();

export function escapeHtml(value: unknown) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]!);
}

export function paintIcons() {
  createIcons({ icons });
}

export function renderRegion(container: Element, html: string) {
  const active = document.activeElement;
  const isTextInput = active instanceof HTMLInputElement && container.contains(active) && active.selectionStart !== null;
  const selector = isTextInput ? active.getAttribute('oninput') : null;
  const selection = isTextInput ? [active.selectionStart!, active.selectionEnd!] as const : null;
  const openFilter = isTextInput ? active.closest<HTMLDetailsElement>('.company-filter[open]')?.id : undefined;

  let root = roots.get(container);
  if (!root) {
    root = createRoot(container);
    roots.set(container, root);
  }
  const currentRoot = root;
  flushSync(() => currentRoot.render(
    <div className="contents" dangerouslySetInnerHTML={{ __html: html }} />
  ));

  if (selector && selection && !active?.isConnected) {
    const filter = openFilter ? document.getElementById(openFilter) : null;
    if (filter instanceof HTMLDetailsElement) filter.open = true;
    const input = Array.from(container.querySelectorAll('input')).find(el => el.getAttribute('oninput') === selector);
    input?.focus({ preventScroll: true });
    input?.setSelectionRange(...selection);
  }
}

