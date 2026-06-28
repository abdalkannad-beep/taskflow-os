import { useMemo } from 'react';
import { Search } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useUiStore, type ViewKey } from '../../store/uiStore';
import { pick } from '../../utils/i18nHelpers';

const views: ViewKey[] = ['dashboard','tasks','projects','calendar','kanban','focus','habits','achievements','assistant','aiCore','files','sync','activity','automation','environment','productivity','collaboration','desktopMobile','analytics','release','settings'];

export function CommandPalette() {
  const { t, locale } = useI18n();
  const open = useUiStore((s) => s.commandOpen);
  const setOpen = useUiStore((s) => s.setCommandOpen);
  const setView = useUiStore((s) => s.setView);
  const commands = useMemo(() => views.map((v) => ({ view: v, label: t(v) })), [t]);
  if (!open) return null;
  return <div className="command-palette" onClick={() => setOpen(false)}><div className="command-panel" onClick={(e) => e.stopPropagation()}><div className="command-input"><Search size={18}/><input autoFocus placeholder={pick(locale, 'اكتب للبحث عن صفحة أو أمر...', 'Type to search for a page or command...')}/></div><div className="commands">{commands.map((c) => <button className="command" key={c.view} onClick={() => { setView(c.view); setOpen(false); }}><span>{c.label}</span><kbd>Enter</kbd></button>)}</div></div></div>;
}
