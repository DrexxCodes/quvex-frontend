/** Runs before first paint so there is no light-to-dark flash. Lives in <head>. */
const script = `(function(){try{var t=localStorage.getItem('quvex-theme');var d=t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch(e){}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
