import './style.css'

// -------------------------------
// Utilidades de normalização
// -------------------------------
function stripAccents(s) {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function normName(s) {
  return stripAccents(String(s || ''))
    .toUpperCase()
    .replace(/[^A-Z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function normNum(s) {
  const m = String(s || '').match(/\d+/g)
  return m ? m.join('') : ''
}

function guessParseLine(line) {
  const raw = String(line || '').trim()
  if (!raw) return null

  const sep = raw.includes('\t')
    ? '\t'
    : raw.includes(';')
      ? ';'
      : raw.includes('|')
        ? '|'
        : raw.includes(',')
          ? ','
          : raw.includes(' - ')
            ? ' - '
            : raw.includes(' — ')
              ? ' — '
              : raw.includes('-')
                ? '-'
                : null

  let right = ''
  if (sep) {
    const parts = raw
      .split(sep)
      .map((x) => x.trim())
      .filter(Boolean)
    if (parts.length >= 2) {
      right = parts.slice(1).join(' ')
    }
  }

  const n = normNum(raw)

  let name = raw
    .replace(/\d+/g, ' ')
    .replace(/\b(GUIA|N[ºO]|NUMERO|NÚMERO|NR|NO|ID)\b/gi, ' ')
    .replace(/[|;:,/\\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (right && normName(right).length >= 3) name = right

  if (n && !name) name = ''

  if (!n) {
    name = raw.replace(/\s+/g, ' ').trim()
  }

  return {
    raw,
    numero: n,
    nome: name,
    nKey: n ? n : '',
    nameKey: name ? normName(name) : ''
  }
}

function parseList(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const out = []
  for (const line of lines) {
    const obj = guessParseLine(line)
    if (obj) out.push(obj)
  }
  return out
}

// -------------------------------
// Matching
// -------------------------------
function containsApprox(a, b) {
  if (!a || !b) return false
  if (a.length < 5 || b.length < 5) return false
  return a.includes(b) || b.includes(a)
}

function buildIndex(items) {
  const byNum = new Map()
  const byName = new Map()

  items.forEach((it, idx) => {
    if (it.nKey) {
      if (!byNum.has(it.nKey)) byNum.set(it.nKey, [])
      byNum.get(it.nKey).push(idx)
    }
    if (it.nameKey) {
      if (!byName.has(it.nameKey)) byName.set(it.nameKey, [])
      byName.get(it.nameKey).push(idx)
    }
  })

  return { byNum, byName }
}

function matchLists(listA, listB, opt) {
  const idxB = buildIndex(listB)
  const usedB = new Set()

  const matches = []
  const onlyA = []

  for (let i = 0; i < listA.length; i++) {
    const a = listA[i]
    let bIdx = null

    if (opt.byNum && a.nKey) {
      const cand = idxB.byNum.get(a.nKey) || []
      const free = cand.find((j) => !usedB.has(j))
      if (free !== undefined) bIdx = free
    }

    if (bIdx === null && opt.byName && a.nameKey) {
      const cand = idxB.byName.get(a.nameKey) || []
      const free = cand.find((j) => !usedB.has(j))
      if (free !== undefined) bIdx = free
    }

    if (bIdx === null && opt.byName && opt.approx && a.nameKey) {
      for (let j = 0; j < listB.length; j++) {
        if (usedB.has(j)) continue
        const b = listB[j]
        if (!b.nameKey) continue
        if (containsApprox(a.nameKey, b.nameKey)) {
          bIdx = j
          break
        }
      }
    }

    if (bIdx !== null) {
      usedB.add(bIdx)
      matches.push({ a, b: listB[bIdx] })
    } else {
      onlyA.push(a)
    }
  }

  const onlyB = listB.filter((_, j) => !usedB.has(j))
  return { matches, onlyA, onlyB }
}

// -------------------------------
// Bonecos (SVG)
// -------------------------------
function bonecoSVG(pose = 'standing') {
  if (pose === 'sitting') {
    return `
<svg viewBox="0 0 140 140" class="w-20 h-20">
  <defs>
    <linearGradient id="g1" x1="0" x2="1">
      <stop offset="0" stop-color="rgba(99,102,241,.85)"/>
      <stop offset="1" stop-color="rgba(16,185,129,.75)"/>
    </linearGradient>
  </defs>
  <circle cx="70" cy="36" r="18" fill="url(#g1)" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
  <circle cx="64" cy="34" r="2.5" fill="rgba(0,0,0,.55)"/>
  <circle cx="76" cy="34" r="2.5" fill="rgba(0,0,0,.55)"/>
  <path d="M63 42 Q70 47 77 42" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="2" stroke-linecap="round"/>
  <rect x="54" y="55" width="32" height="34" rx="10" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.22)" />
  <path d="M54 62 Q40 70 46 84" fill="none" stroke="rgba(255,255,255,.30)" stroke-width="6" stroke-linecap="round"/>
  <path d="M86 62 Q100 70 94 84" fill="none" stroke="rgba(255,255,255,.30)" stroke-width="6" stroke-linecap="round"/>
  <path d="M60 88 Q62 106 78 106" fill="none" stroke="rgba(255,255,255,.30)" stroke-width="8" stroke-linecap="round"/>
  <path d="M78 90 Q86 100 94 98" fill="none" stroke="rgba(255,255,255,.30)" stroke-width="8" stroke-linecap="round"/>
  <path d="M46 108 H102" stroke="rgba(255,255,255,.22)" stroke-width="6" stroke-linecap="round"/>
  <path d="M54 108 V124" stroke="rgba(255,255,255,.18)" stroke-width="6" stroke-linecap="round"/>
  <path d="M96 108 V124" stroke="rgba(255,255,255,.18)" stroke-width="6" stroke-linecap="round"/>
</svg>`
  }

  return `
<svg viewBox="0 0 140 140" class="w-20 h-20">
  <defs>
    <linearGradient id="g2" x1="0" x2="1">
      <stop offset="0" stop-color="rgba(245,158,11,.85)"/>
      <stop offset="1" stop-color="rgba(239,68,68,.75)"/>
    </linearGradient>
  </defs>
  <circle cx="70" cy="36" r="18" fill="url(#g2)" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
  <circle cx="64" cy="34" r="2.5" fill="rgba(0,0,0,.55)"/>
  <circle cx="76" cy="34" r="2.5" fill="rgba(0,0,0,.55)"/>
  <path d="M62 44 Q70 40 78 44" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="2" stroke-linecap="round"/>
  <rect x="54" y="55" width="32" height="38" rx="10" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.22)" />
  <path d="M54 65 Q38 78 48 92" fill="none" stroke="rgba(255,255,255,.30)" stroke-width="6" stroke-linecap="round"/>
  <path d="M86 65 Q102 78 92 92" fill="none" stroke="rgba(255,255,255,.30)" stroke-width="6" stroke-linecap="round"/>
  <path d="M62 92 V122" stroke="rgba(255,255,255,.30)" stroke-width="8" stroke-linecap="round"/>
  <path d="M78 92 V122" stroke="rgba(255,255,255,.30)" stroke-width="8" stroke-linecap="round"/>
  <path d="M56 124 H68" stroke="rgba(255,255,255,.20)" stroke-width="6" stroke-linecap="round"/>
  <path d="M72 124 H84" stroke="rgba(255,255,255,.20)" stroke-width="6" stroke-linecap="round"/>
</svg>`
}

function fmtItem(it) {
  const n = it.numero ? `#${it.numero}` : '(sem número)'
  const nm = it.nome ? it.nome : '(sem nome)'
  return { n, nm }
}

function card(html) {
  const div = document.createElement('div')
  div.className = 'glass rounded-2xl p-3 sm:p-4'
  div.innerHTML = html
  return div
}

function renderResults(res) {
  const elM = document.getElementById('matches')
  const elA = document.getElementById('onlyA')
  const elB = document.getElementById('onlyB')
  elM.innerHTML = ''
  elA.innerHTML = ''
  elB.innerHTML = ''

  document.getElementById('sumA').textContent = String(window.__lastA?.length || 0)
  document.getElementById('sumB').textContent = String(window.__lastB?.length || 0)
  document.getElementById('sumM').textContent = String(res.matches.length)
  document.getElementById('sumOA').textContent = String(res.onlyA.length)
  document.getElementById('sumOB').textContent = String(res.onlyB.length)

  res.matches.forEach((pair, idx) => {
    const A = fmtItem(pair.a)
    const B = fmtItem(pair.b)
    elM.appendChild(
      card(`
        <div class="flex gap-3 items-start">
          <div class="shrink-0">${bonecoSVG('sitting')}</div>
          <div class="min-w-0">
            <div class="text-sm text-slate-200 font-semibold mb-1">Match ${idx + 1}</div>
            <div class="grid grid-cols-1 gap-2">
              <div class="rounded-xl p-2" style="background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08);">
                <div class="text-xs text-slate-300">Lista A</div>
                <div class="mono text-sm break-words">${A.n}</div>
                <div class="text-sm break-words">${A.nm}</div>
              </div>
              <div class="rounded-xl p-2" style="background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.08);">
                <div class="text-xs text-slate-300">Lista B</div>
                <div class="mono text-sm break-words">${B.n}</div>
                <div class="text-sm break-words">${B.nm}</div>
              </div>
            </div>
          </div>
        </div>
      `)
    )
  })

  res.onlyA.forEach((it) => {
    const X = fmtItem(it)
    elA.appendChild(
      card(`
        <div class="flex gap-3 items-center">
          <div class="shrink-0">${bonecoSVG('standing')}</div>
          <div class="min-w-0">
            <div class="mono text-sm break-words">${X.n}</div>
            <div class="text-sm break-words">${X.nm}</div>
            <div class="text-xs text-slate-300 mt-1">Não encontrado na Lista B</div>
          </div>
        </div>
      `)
    )
  })

  res.onlyB.forEach((it) => {
    const X = fmtItem(it)
    elB.appendChild(
      card(`
        <div class="flex gap-3 items-center">
          <div class="shrink-0">${bonecoSVG('standing')}</div>
          <div class="min-w-0">
            <div class="mono text-sm break-words">${X.n}</div>
            <div class="text-sm break-words">${X.nm}</div>
            <div class="text-xs text-slate-300 mt-1">Não encontrado na Lista A</div>
          </div>
        </div>
      `)
    )
  })
}

function buildResumoTexto(res) {
  const lines = []
  lines.push('RESUMO CONFERÊNCIA')
  lines.push(`Total A: ${window.__lastA.length}`)
  lines.push(`Total B: ${window.__lastB.length}`)
  lines.push(`Correspondentes: ${res.matches.length}`)
  lines.push(`Só na A: ${res.onlyA.length}`)
  lines.push(`Só na B: ${res.onlyB.length}`)
  lines.push('')

  lines.push('CORRESPONDENTES (A <-> B):')
  res.matches.slice(0, 200).forEach((p, i) => {
    const A = fmtItem(p.a)
    const B = fmtItem(p.b)
    lines.push(`${i + 1}. A ${A.n} | ${A.nm}  <->  B ${B.n} | ${B.nm}`)
  })
  if (res.matches.length > 200) lines.push(`... (${res.matches.length - 200} restantes)`) 

  lines.push('')
  lines.push('SÓ NA A:')
  res.onlyA.slice(0, 200).forEach((it, i) => {
    const X = fmtItem(it)
    lines.push(`${i + 1}. ${X.n} | ${X.nm}`)
  })
  if (res.onlyA.length > 200) lines.push(`... (${res.onlyA.length - 200} restantes)`) 

  lines.push('')
  lines.push('SÓ NA B:')
  res.onlyB.slice(0, 200).forEach((it, i) => {
    const X = fmtItem(it)
    lines.push(`${i + 1}. ${X.n} | ${X.nm}`)
  })
  if (res.onlyB.length > 200) lines.push(`... (${res.onlyB.length - 200} restantes)`) 

  return lines.join('\n')
}

function downloadCSV(res) {
  const rows = []
  rows.push(['status', 'lado', 'numero', 'nome', 'numero_par', 'nome_par'].join(';'))

  res.matches.forEach((p) => {
    rows.push(['MATCH', 'A', p.a.numero || '', p.a.nome || '', p.b.numero || '', p.b.nome || ''].join(';'))
    rows.push(['MATCH', 'B', p.b.numero || '', p.b.nome || '', p.a.numero || '', p.a.nome || ''].join(';'))
  })

  res.onlyA.forEach((it) => rows.push(['ONLY', 'A', it.numero || '', it.nome || '', '', ''].join(';')))
  res.onlyB.forEach((it) => rows.push(['ONLY', 'B', it.numero || '', it.nome || '', '', ''].join(';')))

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'conferencia_guias.csv'
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

// -------------------------------
// Eventos
// -------------------------------
function run() {
  const listA = parseList(document.getElementById('txtA').value)
  const listB = parseList(document.getElementById('txtB').value)
  window.__lastA = listA
  window.__lastB = listB

  const opt = {
    byNum: document.getElementById('chkNumero').checked,
    byName: document.getElementById('chkNome').checked,
    approx: document.getElementById('chkAprox').checked
  }

  if (!opt.byNum && !opt.byName) opt.byNum = true

  const res = matchLists(listA, listB, opt)
  window.__lastRes = res
  renderResults(res)
}

document.getElementById('btnConferir').addEventListener('click', run)

document.getElementById('btnLimpar').addEventListener('click', () => {
  document.getElementById('txtA').value = ''
  document.getElementById('txtB').value = ''
  window.__lastA = []
  window.__lastB = []
  window.__lastRes = { matches: [], onlyA: [], onlyB: [] }
  renderResults(window.__lastRes)
})

document.getElementById('btnDemo').addEventListener('click', () => {
  document.getElementById('txtA').value = `123456; João da Silva\n998877 | Maria Souza\n445566\nGUIA: 777888 - Ana Clara`
  document.getElementById('txtB').value = `123.456-0 - JOAO DA SILVA\n998877; Maria Souza\n999000; Alguém que não existe\nAna Clara`
  run()
})

document.getElementById('btnCopiar').addEventListener('click', async () => {
  const res = window.__lastRes || { matches: [], onlyA: [], onlyB: [] }
  const txt = buildResumoTexto(res)
  try {
    await navigator.clipboard.writeText(txt)
    alert('Resumo copiado para a área de transferência.')
  } catch {
    const ta = document.createElement('textarea')
    ta.value = txt
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
    alert('Resumo copiado (modo compatibilidade).')
  }
})

document.getElementById('btnCSV').addEventListener('click', () => {
  const res = window.__lastRes || { matches: [], onlyA: [], onlyB: [] }
  downloadCSV(res)
})

window.__lastA = []
window.__lastB = []
window.__lastRes = { matches: [], onlyA: [], onlyB: [] }
renderResults(window.__lastRes)
