// Abaqus/CalculiX Outline: DocumentSymbolProvider for Abaqus and CalculiX input files.
// Hierarchy: *Part / *Assembly / *Instance / *Step open containers closed by *End ...;
// *Material groups the property keywords that follow it.
const vscode = require('vscode');

const K = vscode.SymbolKind;

const CONTAINERS = {
  part: { end: 'end part', kind: K.Class },
  assembly: { end: 'end assembly', kind: K.Module },
  instance: { end: 'end instance', kind: K.Object },
  step: { end: 'end step', kind: K.Event },
};

const MATERIAL_PROPS = new Set([
  'elastic', 'plastic', 'density', 'hyperelastic', 'hyperfoam', 'viscoelastic',
  'damping', 'expansion', 'conductivity', 'specific heat', 'depvar', 'user material',
  'creep', 'damage initiation', 'damage evolution', 'damage stabilization',
  'ductile damage initiation', 'shear damage initiation', 'rate dependent',
  'cyclic hardening', 'drucker prager', 'drucker prager hardening', 'mohr coulomb',
  'mohr coulomb hardening', 'cap plasticity', 'cap hardening', 'crushable foam',
  'crushable foam hardening', 'concrete damaged plasticity', 'concrete tension stiffening',
  'concrete compression hardening', 'concrete tension damage', 'concrete compression damage',
  'mullins effect', 'potential', 'regularize', 'user defined field', 'latent heat',
  'electrical conductivity', 'piezoelectric', 'dielectric', 'porous elastic',
  'johnson cook', 'swelling', 'gasket thickness behavior',
  // CalculiX-specific
  'deformation plasticity', 'anisotropic hyperelastic', 'specific gas constant',
  'fluid constants', 'magnetic permeability',
]);

const KIND_BY_KEYWORD = {
  heading: K.String,
  node: K.Field, element: K.Field,
  nset: K.Array, elset: K.Array, surface: K.Interface,
  material: K.Struct,
  'solid section': K.TypeParameter, 'shell section': K.TypeParameter,
  'beam section': K.TypeParameter, 'membrane section': K.TypeParameter,
  'cohesive section': K.TypeParameter,
  boundary: K.Constant, cload: K.Operator, dload: K.Operator, dsload: K.Operator,
  amplitude: K.Function, contact: K.Event, 'contact pair': K.Event,
  'surface interaction': K.Interface, 'initial conditions': K.Constant,
  // CalculiX output requests
  'node file': K.Key, 'el file': K.Key, 'node print': K.Key, 'el print': K.Key,
  'contact file': K.Key, 'contact print': K.Key, 'section print': K.Key,
  output: K.Key, 'node output': K.Key, 'element output': K.Key,
  'contact output': K.Key, 'field output': K.Key, 'history output': K.Key,
  static: K.Method, dynamic: K.Method, 'dynamic, explicit': K.Method,
  include: K.File,
};

function isEnd(kw) { return kw.startsWith('end '); }

// Parse "*Keyword, a=b, c" (with continuation lines already joined).
function parseKeyword(text) {
  const parts = text.replace(/^\*/, '').split(',').map((s) => s.trim()).filter(Boolean);
  const keyword = (parts.shift() || '').replace(/\s+/g, ' ');
  const params = {};
  const flags = [];
  for (const p of parts) {
    const eq = p.indexOf('=');
    if (eq >= 0) params[p.slice(0, eq).trim().toLowerCase()] = p.slice(eq + 1).trim();
    else flags.push(p);
  }
  return { keyword, lower: keyword.toLowerCase(), params, flags };
}

function labelFor(info) {
  const p = info.params;
  const name = p.name || p.nset || p.elset || p.input || p.part || p.material;
  const detail = Object.entries(p)
    .filter(([, v]) => v !== name)
    .map(([k, v]) => `${k}=${v}`)
    .concat(info.flags)
    .join(', ');
  return { name: name ? `${info.keyword}: ${name}` : info.keyword, detail };
}

function provideSymbols(doc) {
  const lineCount = doc.lineCount;
  // 1) collect keyword lines
  const kws = [];
  for (let i = 0; i < lineCount; i++) {
    const t = doc.lineAt(i).text;
    if (!t.startsWith('*') || t.startsWith('**')) continue;
    let text = t.trim();
    let last = i;
    // keyword line continues when it ends with a comma
    while (text.endsWith(',') && last + 1 < lineCount) {
      const nxt = doc.lineAt(last + 1).text.trim();
      if (nxt.startsWith('*')) break;
      text += ' ' + nxt;
      last++;
    }
    kws.push({ line: i, info: parseKeyword(text) });
    i = last;
  }

  // 2) build tree
  const root = [];
  const stack = []; // { sym, type: 'container'|'material', endKw }
  let stepNo = 0;
  const lineEnd = (l) => doc.lineAt(Math.max(0, Math.min(l, lineCount - 1))).range.end;
  const children = () => (stack.length ? stack[stack.length - 1].sym.children : root);
  const close = (entry, lastLine) => {
    entry.sym.range = new vscode.Range(entry.sym.range.start, lineEnd(lastLine));
  };

  for (let idx = 0; idx < kws.length; idx++) {
    const { line, info } = kws[idx];
    const nextLine = idx + 1 < kws.length ? kws[idx + 1].line : lineCount;
    const lw = info.lower;

    // a non-property keyword ends an open *Material group
    while (stack.length && stack[stack.length - 1].type === 'material' && !MATERIAL_PROPS.has(lw)) {
      close(stack.pop(), line - 1);
    }

    if (isEnd(lw)) {
      // close up to and including the matching container
      const j = stack.map((e) => e.endKw).lastIndexOf(lw);
      if (j >= 0) {
        while (stack.length > j + 1) close(stack.pop(), line - 1);
        close(stack.pop(), line);
      }
      continue;
    }

    let { name, detail } = labelFor(info);
    if (lw === 'step') {
      stepNo++;
      name = info.params.name ? `Step ${stepNo}: ${info.params.name}` : `Step ${stepNo}`;
    }
    const container = CONTAINERS[lw];
    const kind = container ? container.kind : (KIND_BY_KEYWORD[lw] ?? K.Property);
    const start = new vscode.Position(line, 0);
    const sym = new vscode.DocumentSymbol(
      name, detail, kind,
      new vscode.Range(start, lineEnd(nextLine - 1)),
      doc.lineAt(line).range,
    );
    children().push(sym);

    if (container) stack.push({ sym, type: 'container', endKw: container.end });
    else if (lw === 'material') stack.push({ sym, type: 'material', endKw: null });
  }
  while (stack.length) close(stack.pop(), lineCount - 1);
  return root;
}

function activate(context) {
  const selector = [{ language: 'abaqus' }, { language: 'calculix' }];
  context.subscriptions.push(
    vscode.languages.registerDocumentSymbolProvider(
      selector,
      { provideDocumentSymbols: provideSymbols },
      { label: 'Abaqus/CalculiX' },
    ),
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
