import React, { useState, useEffect, useMemo } from 'react';

const getBranchQty = (item, branch, defaultBranch) => {
  if (!item) return 0;
  if (item.branchStock && typeof item.branchStock === 'object' && Object.keys(item.branchStock).length > 0) {
    return Number(item.branchStock[branch]) || 0;
  }
  return branch === defaultBranch ? (Number(item.stock) || 0) : 0;
};

const normalizeText = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

// =========================================================================
// 1. MODAL: ARMAR NUEVO SKU DE KIT / CANASTA (O ARMAR UNIDADES ADICIONALES)
// =========================================================================
export function AssembleKitModal({
  isOpen,
  onClose,
  items,
  branches,
  existingKit = null, // Si se abre desde "+ Armar" en una canasta existente
  reuseFromLog = null, // Si se abre desde "Reutilizar Receta" en Historial
  onSuccess
}) {
  const defaultBranch = branches[0] || 'Sucursal Central (San Salvador)';
  const isAddMoreMode = Boolean(existingKit);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [promotionName, setPromotionName] = useState('');
  const [category, setCategory] = useState('Kit / Canasta');
  const [unit, setUnit] = useState('canastas');
  const [branch, setBranch] = useState(defaultBranch);
  const [location, setLocation] = useState('Zona Kits / Promociones');
  const [quantityToAssemble, setQuantityToAssemble] = useState('1');
  const [minStock, setMinStock] = useState('2');
  const [maxStock, setMaxStock] = useState('');
  const [unitCostOverride, setUnitCostOverride] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [selectedComponents, setSelectedComponents] = useState([]); // [{ sku, name, unit, unitCost, qtyPerKit }]
  const [skuSearch, setSkuSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setSkuSearch('');
    setSubmitting(false);

    if (existingKit) {
      setSku(existingKit.sku || '');
      setName(existingKit.name || '');
      setPromotionName(existingKit.promotionName || '');
      setCategory(existingKit.category || 'Kit / Canasta');
      setUnit(existingKit.unit || 'canastas');
      setBranch(defaultBranch);
      setLocation(existingKit.location || 'Zona Kits / Promociones');
      setQuantityToAssemble('1');
      setMinStock(String(existingKit.minStock ?? 2));
      setMaxStock(existingKit.maxStock != null ? String(existingKit.maxStock) : '');
      setUnitCostOverride(existingKit.unitCost != null ? String(existingKit.unitCost) : '');
      setSalePrice(existingKit.salePrice != null ? String(existingKit.salePrice) : '');
      setSelectedComponents(
        (existingKit.kitComponents || []).map(c => ({
          sku: c.sku,
          name: c.name,
          unit: c.unit || 'unidades',
          unitCost: Number(c.unitCost) || 0,
          qtyPerKit: String(c.qtyPerKit || 1)
        }))
      );
    } else if (reuseFromLog) {
      const yearSuffix = new Date().getFullYear();
      setSku(`${reuseFromLog.kitCode}-R${String(Date.now()).slice(-2)}`);
      setName(reuseFromLog.kitName || '');
      setPromotionName(reuseFromLog.promotionName ? `${reuseFromLog.promotionName} (${yearSuffix})` : `Promoción ${yearSuffix}`);
      setCategory(reuseFromLog.category || 'Kit / Canasta');
      setUnit(reuseFromLog.unit || 'canastas');
      setBranch(reuseFromLog.branch && branches.includes(reuseFromLog.branch) ? reuseFromLog.branch : defaultBranch);
      setLocation(reuseFromLog.location || 'Zona Kits / Promociones');
      setQuantityToAssemble('1');
      setMinStock('2');
      setMaxStock('');
      setUnitCostOverride('');
      setSalePrice(reuseFromLog.salePrice != null ? String(reuseFromLog.salePrice) : '');
      setSelectedComponents(
        (reuseFromLog.components || []).map(c => {
          const liveItem = items.find(it => String(it.sku || '').toUpperCase() === String(c.sku || '').toUpperCase());
          return {
            sku: c.sku,
            name: liveItem ? liveItem.name : c.name,
            unit: liveItem ? liveItem.unit : (c.unit || 'unidades'),
            unitCost: liveItem ? (Number(liveItem.unitCost) || 0) : (Number(c.unitCost) || 0),
            qtyPerKit: String(c.qtyPerKit || 1)
          };
        })
      );
    } else {
      setSku('');
      setName('');
      setPromotionName('');
      setCategory('Kit / Canasta');
      setUnit('canastas');
      setBranch(defaultBranch);
      setLocation('Zona Kits / Promociones');
      setQuantityToAssemble('1');
      setMinStock('2');
      setMaxStock('');
      setUnitCostOverride('');
      setSalePrice('');
      setSelectedComponents([]);
    }
  }, [isOpen, existingKit, reuseFromLog, defaultBranch, branches, items]);

  const itemBySku = useMemo(() => {
    const map = new Map();
    (items || []).forEach(it => map.set(String(it.sku || '').trim().toUpperCase(), it));
    return map;
  }, [items]);

  const availablePool = useMemo(() => {
    const chosenSkus = new Set(selectedComponents.map(c => String(c.sku || '').toUpperCase()));
    const q = normalizeText(skuSearch).trim();
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];
    return (items || [])
      .filter(it => {
        const up = String(it.sku || '').toUpperCase();
        if (chosenSkus.has(up)) return false;
        if (existingKit && up === String(existingKit.sku || '').toUpperCase()) return false;
        if (terms.length === 0) return true;
        const target = normalizeText(`${it.sku} ${it.name} ${it.category} ${it.location}`);
        return terms.every(t => target.includes(t));
      })
      .sort((a, b) => {
        const qa = getBranchQty(a, branch, defaultBranch);
        const qb = getBranchQty(b, branch, defaultBranch);
        if ((qa > 0) !== (qb > 0)) return qa > 0 ? -1 : 1;
        return String(a.sku || '').localeCompare(String(b.sku || ''));
      });
  }, [items, selectedComponents, skuSearch, branch, defaultBranch, existingKit]);

  const qtyKitsNum = parseFloat(quantityToAssemble) || 0;

  const componentEvaluation = useMemo(() => {
    let computedUnitCost = 0;
    let maxAssemblable = selectedComponents.length > 0 ? Infinity : 0;
    let hasShortage = false;

    const rows = selectedComponents.map(comp => {
      const liveItem = itemBySku.get(String(comp.sku || '').toUpperCase());
      const avail = liveItem ? getBranchQty(liveItem, branch, defaultBranch) : 0;
      const qtyPerKit = parseFloat(comp.qtyPerKit) || 0;
      const unitCost = liveItem ? (Number(liveItem.unitCost) || 0) : (Number(comp.unitCost) || 0);
      const neededTotal = Math.round(qtyPerKit * qtyKitsNum * 10000) / 10000;
      const isShort = !liveItem || qtyPerKit <= 0 || avail + 1e-6 < neededTotal;
      if (isShort) hasShortage = true;
      if (qtyPerKit > 0) {
        const possible = Math.floor((avail + 1e-9) / qtyPerKit);
        if (possible < maxAssemblable) maxAssemblable = possible;
      } else {
        maxAssemblable = 0;
      }
      computedUnitCost += qtyPerKit * unitCost;
      return {
        ...comp,
        liveItem,
        avail,
        qtyPerKitNum: qtyPerKit,
        unitCost,
        neededTotal,
        isShort
      };
    });

    if (!Number.isFinite(maxAssemblable)) maxAssemblable = 0;
    return {
      rows,
      computedUnitCost: Math.round(computedUnitCost * 100) / 100,
      maxAssemblable,
      hasShortage
    };
  }, [selectedComponents, itemBySku, branch, defaultBranch, qtyKitsNum]);

  const effectiveUnitCost =
    String(unitCostOverride).trim() !== '' && Number.isFinite(parseFloat(unitCostOverride))
      ? parseFloat(unitCostOverride)
      : componentEvaluation.computedUnitCost;

  const marginPct =
    Number(salePrice) > 0 && effectiveUnitCost > 0
      ? (((Number(salePrice) - effectiveUnitCost) / effectiveUnitCost) * 100).toFixed(1)
      : null;

  const handleAddComponent = (it) => {
    setSelectedComponents(prev => [
      ...prev,
      {
        sku: it.sku,
        name: it.name,
        unit: it.unit || 'unidades',
        unitCost: Number(it.unitCost) || 0,
        qtyPerKit: '1'
      }
    ]);
    setErrorMsg('');
  };

  const handleUpdateQtyPerKit = (compSku, value) => {
    setSelectedComponents(prev =>
      prev.map(c => (c.sku === compSku ? { ...c, qtyPerKit: value } : c))
    );
  };

  const handleRemoveComponent = (compSku) => {
    setSelectedComponents(prev => prev.filter(c => c.sku !== compSku));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!sku.trim()) {
      setErrorMsg('Debe ingresar el Código SKU de la canasta / kit.');
      return;
    }
    if (!name.trim()) {
      setErrorMsg('Debe ingresar el Nombre del Producto para la canasta.');
      return;
    }
    if (selectedComponents.length === 0) {
      setErrorMsg('Agregue al menos 1 SKU individual para armar la canasta.');
      return;
    }
    if (qtyKitsNum <= 0) {
      setErrorMsg('La cantidad de canastas a armar debe ser mayor a 0.');
      return;
    }
    if (componentEvaluation.hasShortage) {
      setErrorMsg(`Hay componentes sin existencia suficiente en ${branch}. Ajuste cantidades o cambie de sucursal.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inventario/kits/assemble', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sku: sku.trim().toUpperCase(),
          name: name.trim(),
          promotionName: promotionName.trim(),
          category,
          unit: unit.trim() || 'canastas',
          branch,
          location: location.trim() || 'Zona Kits / Promociones',
          quantityToAssemble: qtyKitsNum,
          minStock: parseFloat(minStock) || 0,
          maxStock: String(maxStock).trim() !== '' ? parseFloat(maxStock) : null,
          unitCost: effectiveUnitCost,
          salePrice: String(salePrice).trim() !== '' ? parseFloat(salePrice) : null,
          components: selectedComponents.map(c => ({
            sku: c.sku,
            qtyPerKit: parseFloat(c.qtyPerKit) || 0
          })),
          addToExisting: isAddMoreMode
        })
      });
      const data = await res.json();
      if (res.ok) {
        onSuccess(data.message);
        onClose();
      } else {
        setErrorMsg(data.error || 'No se pudo armar la canasta / kit.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Error de conexión con el servidor al armar el kit.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full shadow-2xl flex flex-col max-h-[94vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-amber-600 via-orange-600 to-[#0A2540] text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-2xl">
              🧺
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold">
                {isAddMoreMode
                  ? `Armar Unidades Adicionales — ${existingKit.sku}`
                  : reuseFromLog
                    ? `Relanzar Canasta / Promoción desde Receta Histórica`
                    : 'Armar Nuevo SKU de Canasta / Kit (Unificación de SKUs)'}
              </h3>
              <p className="text-xs text-amber-100">
                Retira automáticamente existencias de los SKUs individuales seleccionados y los consolida en 1 solo SKU vendible con trazabilidad permanente.
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-white/80 hover:text-white text-xl font-bold px-2">
            ✕
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl text-xs font-bold flex items-start gap-2">
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Bloque 1: Identificación de la Canasta / SKU Unificado */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-xs font-black text-[#0A2540] uppercase tracking-wider">
                1. Datos del Nuevo SKU Unificado (Canasta / Kit)
              </h4>
              <span className="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                {selectedComponents.length} SKUs individuales en esta canasta
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Código SKU Canasta <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={isAddMoreMode}
                  placeholder="ej. KIT-CAN-NAV-10"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm font-bold uppercase bg-white disabled:bg-gray-100 focus:outline-none focus:border-amber-600"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Nombre del Producto / Canasta <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  disabled={isAddMoreMode}
                  placeholder="ej. Canasta Navideña Familiar (10 Productos)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-semibold bg-white disabled:bg-gray-100 focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Promoción / Temporada
                </label>
                <input
                  type="text"
                  placeholder="ej. Navidad 2026"
                  value={promotionName}
                  onChange={(e) => setPromotionName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Sucursal de Armado <span className="text-rose-600">*</span>
                </label>
                <select
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full px-3 py-2 border border-indigo-300 bg-indigo-50/50 rounded-lg text-xs font-bold text-indigo-950 focus:outline-none focus:border-indigo-600"
                >
                  {branches.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Categoría
                </label>
                <select
                  value={category}
                  disabled={isAddMoreMode}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs font-semibold bg-white disabled:bg-gray-100"
                >
                  <option value="Kit / Canasta">Kit / Canasta (Promoción)</option>
                  <option value="Inventario para Vender">Inventario para Vender</option>
                  <option value="Producto Terminado">Producto Terminado</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Ubicación / Rack
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-black text-amber-900 uppercase mb-1">
                  Canastas a Armar *
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={quantityToAssemble}
                  onChange={(e) => setQuantityToAssemble(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-amber-400 bg-amber-50/40 rounded-lg font-mono text-right text-sm font-black text-amber-950 focus:outline-none focus:border-amber-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Unidad</label>
                <input
                  type="text"
                  required
                  disabled={isAddMoreMode}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="canastas, kits"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs bg-white disabled:bg-gray-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Stock Mínimo</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={minStock}
                  onChange={(e) => setMinStock(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-xs bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Stock Máximo</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="ej. 100"
                  value={maxStock}
                  onChange={(e) => setMaxStock(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-xs bg-white"
                />
              </div>
              <div className="flex flex-col justify-end">
                <div className={`px-2.5 py-2 rounded-lg border text-center text-xs font-bold ${
                  selectedComponents.length === 0
                    ? 'bg-gray-100 text-gray-500 border-gray-200'
                    : componentEvaluation.maxAssemblable >= qtyKitsNum && qtyKitsNum > 0
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : 'bg-rose-50 text-rose-800 border-rose-300'
                }`}>
                  Máx. armable: <span className="font-mono text-sm">{componentEvaluation.maxAssemblable}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bloque 2: Selector de SKUs Individuales (Receta de la Canasta) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Buscador de SKUs disponibles */}
            {!isAddMoreMode && (
              <div className="lg:col-span-5 border border-gray-200 rounded-xl overflow-hidden flex flex-col bg-white">
                <div className="p-3 bg-gray-50 border-b border-gray-200 space-y-2">
                  <div className="text-xs font-black text-[#0A2540] uppercase">
                    2. Agregar SKUs Individuales ({availablePool.length} disponibles)
                  </div>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">🔍</span>
                    <input
                      type="text"
                      value={skuSearch}
                      onChange={(e) => setSkuSearch(e.target.value)}
                      placeholder="Buscar SKU por código o nombre..."
                      className="w-full pl-7 pr-7 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:border-[#006EAD]"
                    />
                    {skuSearch && (
                      <button
                        type="button"
                        onClick={() => setSkuSearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-700 font-bold"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-gray-100">
                  {availablePool.length === 0 ? (
                    <div className="p-4 text-center text-xs text-gray-400">
                      No hay más SKUs que coincidan con la búsqueda.
                    </div>
                  ) : (
                    availablePool.map(it => {
                      const availBranch = getBranchQty(it, branch, defaultBranch);
                      return (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => handleAddComponent(it)}
                          className="w-full text-left px-3 py-2 hover:bg-amber-50/70 transition flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-xs text-[#006EAD]">{it.sku}</span>
                              {it.isKit && (
                                <span className="text-[9px] bg-amber-100 text-amber-800 px-1 rounded font-bold">KIT</span>
                              )}
                            </div>
                            <div className="text-xs text-gray-800 font-medium truncate">{it.name}</div>
                            <div className="text-[10px] text-gray-500 font-mono">
                              Costo: ${it.unitCost} • Disp: <strong className={availBranch > 0 ? 'text-emerald-700' : 'text-rose-600'}>{availBranch} {it.unit}</strong>
                            </div>
                          </div>
                          <span className="shrink-0 px-2 py-1 text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 rounded-md">
                            + Añadir
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Tabla de SKUs seleccionados para la Canasta */}
            <div className={`${isAddMoreMode ? 'lg:col-span-12' : 'lg:col-span-7'} border border-amber-200 rounded-xl overflow-hidden flex flex-col bg-white`}>
              <div className="px-3.5 py-2.5 bg-amber-50/70 border-b border-amber-200 flex items-center justify-between gap-2">
                <span className="text-xs font-black text-amber-950 uppercase">
                  {isAddMoreMode
                    ? `Receta Guardada de ${existingKit.sku} (${componentEvaluation.rows.length} SKUs)`
                    : `Componentes de la Canasta (${componentEvaluation.rows.length} SKUs)`}
                </span>
                <span className="text-[11px] font-mono font-bold text-amber-900">
                  Costo Comp./Canasta: ${componentEvaluation.computedUnitCost.toFixed(2)}
                </span>
              </div>

              <div className="max-h-64 overflow-y-auto">
                {componentEvaluation.rows.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-400 space-y-1">
                    <div className="text-2xl">🧺</div>
                    <p className="font-semibold text-gray-600">Aún no has agregado SKUs a esta canasta.</p>
                    <p>Haz clic en <strong>+ Añadir</strong> en la lista de la izquierda para agregar 2, 10, 20 o más SKUs.</p>
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] font-bold border-b sticky top-0">
                      <tr>
                        <th className="p-2.5">SKU / Producto</th>
                        <th className="p-2.5 text-center">Cant./Canasta</th>
                        <th className="p-2.5 text-right">Total a Retirar</th>
                        <th className="p-2.5 text-right">Disp. Sucursal</th>
                        <th className="p-2.5 text-right">Subtotal</th>
                        {!isAddMoreMode && <th className="p-2.5 text-center"></th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {componentEvaluation.rows.map(row => (
                        <tr key={row.sku} className={row.isShort ? 'bg-rose-50/60' : 'hover:bg-slate-50'}>
                          <td className="p-2.5">
                            <div className="font-mono font-bold text-[#006EAD]">{row.sku}</div>
                            <div className="text-[11px] text-gray-700 truncate max-w-[180px]" title={row.name}>{row.name}</div>
                          </td>
                          <td className="p-2.5 text-center">
                            {isAddMoreMode ? (
                              <span className="font-mono font-bold">{row.qtyPerKit} {row.unit}</span>
                            ) : (
                              <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={row.qtyPerKit}
                                onChange={(e) => handleUpdateQtyPerKit(row.sku, e.target.value)}
                                className="w-16 px-1.5 py-1 border border-gray-300 rounded font-mono text-right text-xs font-bold bg-white focus:outline-none focus:border-amber-600"
                              />
                            )}
                          </td>
                          <td className="p-2.5 text-right font-mono font-bold text-gray-900">
                            -{row.neededTotal} <span className="text-[10px] text-gray-500">{row.unit}</span>
                          </td>
                          <td className="p-2.5 text-right font-mono">
                            <span className={`font-bold ${row.isShort ? 'text-rose-700' : 'text-emerald-700'}`}>
                              {row.avail} {row.unit}
                            </span>
                            {row.isShort && (
                              <span className="block text-[9px] text-rose-700 font-sans font-black">FALTANTE</span>
                            )}
                          </td>
                          <td className="p-2.5 text-right font-mono text-gray-700">
                            ${(row.qtyPerKitNum * row.unitCost).toFixed(2)}
                          </td>
                          {!isAddMoreMode && (
                            <td className="p-2.5 text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveComponent(row.sku)}
                                className="text-rose-500 hover:text-rose-700 font-bold text-xs px-1"
                                title="Quitar de la canasta"
                              >
                                ✕
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>

          {/* Bloque 3: Costos y Precio de Venta de la Canasta */}
          <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                Costo Unitario ($ USD)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder={componentEvaluation.computedUnitCost.toFixed(2)}
                value={unitCostOverride}
                onChange={(e) => setUnitCostOverride(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono text-right text-sm font-bold bg-white focus:outline-none focus:border-emerald-600"
              />
              <span className="text-[10px] text-gray-500 mt-0.5 block">
                Auto-calculado por componentes: <strong>${componentEvaluation.computedUnitCost.toFixed(2)}</strong> (editable si suma empaque).
              </span>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-gray-700 uppercase">
                  Precio de Venta ($ USD)
                </label>
                {marginPct !== null && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                    Number(marginPct) >= 0
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border-rose-300'
                  }`}>
                    Margen: {marginPct}%
                  </span>
                )}
              </div>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="ej. 199.00"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="w-full px-3 py-2 border border-emerald-400 rounded-lg font-mono text-right text-sm font-bold bg-white focus:outline-none focus:border-emerald-600"
              />
              <span className="text-[10px] text-emerald-700 mt-0.5 block">
                Sincronizado con Ventas, Facturación y CRM.
              </span>
            </div>
            <div className="bg-white border border-emerald-200 rounded-lg p-3 text-right">
              <span className="text-[10px] font-bold uppercase text-gray-500 block">Valor Total del Lote Armado</span>
              <span className="text-lg font-black font-mono text-[#0A2540]">
                ${(effectiveUnitCost * qtyKitsNum).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-gray-500 block">
                {qtyKitsNum} {unit} × ${effectiveUnitCost.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-wrap justify-between items-center gap-3 pt-3 border-t">
            <span className="text-xs text-gray-500">
              Al confirmar, se descuenta el stock individual en <strong>{branch}</strong> y queda registro en Kardex e Historial.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting || selectedComponents.length === 0 || componentEvaluation.hasShortage}
                className="px-5 py-2 text-sm bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-extrabold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>🧺</span>
                <span>
                  {submitting
                    ? 'Armando Canastas...'
                    : isAddMoreMode
                      ? `Armar +${qtyKitsNum} ${unit} Adicionales`
                      : `Crear Canasta (${qtyKitsNum} ${unit}) y Retirar SKUs`}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// =========================================================================
// 2. MODAL: DESARMAR CANASTAS SOBRANTES / ELIMINAR SKU DE CANASTA
// =========================================================================
export function DismantleKitModal({
  isOpen,
  onClose,
  kitItem,
  branches,
  onSuccess
}) {
  const defaultBranch = branches[0] || 'Sucursal Central (San Salvador)';
  const [deleteKitSku, setDeleteKitSku] = useState(true);
  const [branch, setBranch] = useState(defaultBranch);
  const [quantityToDismantle, setQuantityToDismantle] = useState('1');
  const [reason, setReason] = useState('Fin de promoción - devolución de canastas sobrantes a existencias individuales');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen || !kitItem) return;
    setErrorMsg('');
    setSubmitting(false);
    setDeleteKitSku(true);
    setReason('Fin de promoción - devolución de canastas sobrantes a existencias individuales');

    // Detectar primera sucursal con stock > 0
    const firstWithStock = branches.find(b => getBranchQty(kitItem, b, defaultBranch) > 0) || defaultBranch;
    setBranch(firstWithStock);
    const qtyInFirst = getBranchQty(kitItem, firstWithStock, defaultBranch);
    setQuantityToDismantle(String(qtyInFirst > 0 ? qtyInFirst : 1));
  }, [isOpen, kitItem, branches, defaultBranch]);

  if (!isOpen || !kitItem) return null;

  const recipe = Array.isArray(kitItem.kitComponents) ? kitItem.kitComponents : [];
  const totalKitStock = Number(kitItem.stock) || 0;
  const branchAvail = getBranchQty(kitItem, branch, defaultBranch);
  const effectiveQty = deleteKitSku ? totalKitStock : (parseFloat(quantityToDismantle) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!deleteKitSku) {
      if (effectiveQty <= 0) {
        setErrorMsg('Ingrese una cantidad válida mayor a cero para desarmar.');
        return;
      }
      if (effectiveQty > branchAvail + 1e-6) {
        setErrorMsg(`No hay suficientes canastas en ${branch}. Disponible: ${branchAvail} ${kitItem.unit}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/inventario/kits/${kitItem.id}/dismantle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deleteKitSku,
          branch,
          quantityToDismantle: effectiveQty,
          reason: reason.trim() || 'Desarmado de canasta promocional'
        })
      });
      const data = await res.json();
      if (res.ok) {
        onSuccess(data.message);
        onClose();
      } else {
        setErrorMsg(data.error || 'Error al desarmar la canasta.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Error de conexión con el servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-rose-700 via-orange-700 to-[#0A2540] text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🔓</span>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold">
                Desarmar Canasta / Liquidar Promoción
              </h3>
              <p className="text-xs text-rose-100">
                [{kitItem.sku}] {kitItem.name} • Regresa cada SKU individual a sus existencias
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-white/80 hover:text-white text-xl font-bold px-2">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-sm">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 rounded-xl text-xs font-bold">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Existencias actuales de la canasta */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-bold text-gray-700 uppercase">Canastas Sobrantes Actuales:</span>
              <span className="text-base font-mono font-black text-amber-800">
                {totalKitStock} {kitItem.unit}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {branches.map(b => {
                const q = getBranchQty(kitItem, b, defaultBranch);
                return (
                  <span
                    key={b}
                    className={`px-2 py-0.5 rounded border font-mono text-[11px] font-bold ${
                      q > 0 ? 'bg-amber-50 text-amber-900 border-amber-300' : 'bg-white text-gray-400 border-gray-200'
                    }`}
                  >
                    {b.split(' (')[0]}: {q}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Modalidad de desarmado */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDeleteKitSku(true)}
              className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                deleteKitSku
                  ? 'border-rose-600 bg-rose-50/70 ring-2 ring-rose-200'
                  : 'border-gray-200 bg-white hover:bg-gray-50'
              }`}
            >
              <div className="font-black text-xs text-rose-900 flex items-center gap-1.5">
                <span>🗑️</span> Fin de Promoción: Desarmar y Eliminar SKU
              </div>
              <p className="text-[11px] text-gray-600 mt-1">
                Desarma las <strong>{totalKitStock} {kitItem.unit}</strong> sobrantes, regresa todos los SKUs individuales a su sucursal, elimina el SKU de canasta del catálogo activo y <strong>conserva la trazabilidad en Historial de Kits</strong>.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDeleteKitSku(false)}
              className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                !deleteKitSku
                  ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-200'
                  : 'border-gray-200 bg-white hover:bg-gray-50'
              }`}
            >
              <div className="font-black text-xs text-amber-900 flex items-center gap-1.5">
                <span>↩️</span> Desarmado Parcial (Mantener SKU Activo)
              </div>
              <p className="text-[11px] text-gray-600 mt-1">
                Desarma solo una parte de las canastas en una sucursal y mantiene el SKU de canasta disponible para seguir vendiendo.
              </p>
            </button>
          </div>

          {!deleteKitSku && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-amber-50/40 p-3 rounded-xl border border-amber-200">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Sucursal</label>
                <select
                  value={branch}
                  onChange={(e) => {
                    const b = e.target.value;
                    setBranch(b);
                    const q = getBranchQty(kitItem, b, defaultBranch);
                    setQuantityToDismantle(String(q > 0 ? q : 1));
                  }}
                  className="w-full px-3 py-2 border border-amber-300 bg-white rounded-lg text-xs font-bold"
                >
                  {branches.map(b => (
                    <option key={b} value={b}>
                      {b} (Disp: {getBranchQty(kitItem, b, defaultBranch)} {kitItem.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">Cantidad a Desarmar</label>
                <input
                  type="number"
                  min="1"
                  max={branchAvail || 1}
                  step="1"
                  required
                  value={quantityToDismantle}
                  onChange={(e) => setQuantityToDismantle(e.target.value)}
                  className="w-full px-3 py-2 border border-amber-300 bg-white rounded-lg font-mono text-right text-sm font-bold"
                />
              </div>
            </div>
          )}

          {/* Vista previa de SKUs individuales que regresan al inventario */}
          <div className="border border-emerald-200 rounded-xl overflow-hidden">
            <div className="px-3.5 py-2 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between text-xs">
              <span className="font-black text-emerald-950 uppercase">
                Existencias que Regresarán al Inventario Individual ({recipe.length} SKUs)
              </span>
              <span className="font-mono font-bold text-emerald-800">
                Desarmando: {effectiveQty} {kitItem.unit}
              </span>
            </div>
            <div className="max-h-52 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 text-[10px] uppercase font-bold border-b">
                  <tr>
                    <th className="p-2.5">SKU Individual</th>
                    <th className="p-2.5">Producto</th>
                    <th className="p-2.5 text-right">Cant./Canasta</th>
                    <th className="p-2.5 text-right text-emerald-700">Regresa a Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-mono">
                  {recipe.map((c, idx) => {
                    const ret = Math.round((Number(c.qtyPerKit) || 0) * effectiveQty * 10000) / 10000;
                    return (
                      <tr key={idx} className="hover:bg-emerald-50/30">
                        <td className="p-2.5 font-bold text-[#006EAD]">{c.sku}</td>
                        <td className="p-2.5 font-sans text-gray-800">{c.name}</td>
                        <td className="p-2.5 text-right text-gray-500">{c.qtyPerKit} {c.unit}</td>
                        <td className="p-2.5 text-right font-extrabold text-emerald-700">
                          +{ret} {c.unit}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
              Motivo / Observación para Trazabilidad
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || (!deleteKitSku && effectiveQty <= 0)}
              className={`px-5 py-2 text-sm text-white font-extrabold rounded-lg shadow-sm transition cursor-pointer disabled:opacity-50 ${
                deleteKitSku ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {submitting
                ? 'Procesando...'
                : deleteKitSku
                  ? `🔓 Desarmar (${effectiveQty}) y Eliminar Canasta`
                  : `↩️ Desarmar ${effectiveQty} ${kitItem.unit} y Reintegrar`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// =========================================================================
// 3. MODAL: HISTORIAL Y TRAZABILIDAD PERMANENTE DE KITS / PROMOCIONES
// =========================================================================
export function KitHistoryModal({
  isOpen,
  onClose,
  historyLogs,
  loading,
  onReuseRecipe,
  onDismantleActive
}) {
  const [filterTab, setFilterTab] = useState('Todas'); // 'Todas' | 'Activa' | 'Finalizada'
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const filtered = useMemo(() => {
    const q = normalizeText(search).trim();
    return (historyLogs || []).filter(log => {
      if (filterTab === 'Activa' && log.status !== 'Activa') return false;
      if (filterTab === 'Finalizada' && log.status === 'Activa') return false;
      if (!q) return true;
      const compStr = (log.components || []).map(c => `${c.sku} ${c.name}`).join(' ');
      const target = normalizeText(`${log.kitCode} ${log.kitName} ${log.promotionName || ''} ${log.branch} ${compStr}`);
      return target.includes(q);
    });
  }, [historyLogs, filterTab, search]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl max-w-5xl w-full shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-[#0A2540] via-indigo-900 to-amber-700 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📜</span>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold">
                Historial y Trazabilidad de Canastas & Kits Promocionales
              </h3>
              <p className="text-xs text-indigo-100">
                Registro permanente de recetas, costos, ventas y desarmados para auditoría y futuras promociones
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="text-white/80 hover:text-white text-xl font-bold px-2">
            ✕
          </button>
        </div>

        <div className="px-5 py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'Todas', label: `Todas (${(historyLogs || []).length})` },
              { id: 'Activa', label: `Activas (${(historyLogs || []).filter(l => l.status === 'Activa').length})` },
              { id: 'Finalizada', label: `Finalizadas / Eliminadas (${(historyLogs || []).filter(l => l.status !== 'Activa').length})` }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  filterTab === tab.id
                    ? 'bg-[#006EAD] text-white shadow-sm'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Buscar por SKU, nombre de canasta, promoción o componente..."
            className="w-full sm:w-80 px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:border-[#006EAD]"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-gray-400 text-sm">Consultando historial de promociones...</div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm space-y-2">
              <div className="text-3xl">🧺</div>
              <p className="font-bold text-gray-600">No hay registros de canastas / kits aún.</p>
              <p className="text-xs">Al crear tu primera canasta desde <strong>🧺 ARMAR KIT / CANASTA</strong>, su receta e historial quedarán guardados aquí permanentemente.</p>
            </div>
          ) : (
            filtered.map(log => {
              const isExpanded = expandedId === log.id;
              const isAct = log.status === 'Activa';
              const comps = log.components || [];
              const events = log.events || [];
              return (
                <div key={log.id} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-2xs">
                  <div className="p-4 flex flex-wrap items-start justify-between gap-3 bg-slate-50/70">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-sm text-[#006EAD]">{log.kitCode}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          isAct
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-purple-100 text-purple-800 border-purple-300'
                        }`}>
                          {log.status}
                        </span>
                        {log.promotionName && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold">
                            🎯 {log.promotionName}
                          </span>
                        )}
                        <span className="text-[11px] text-gray-500">
                          • {comps.length} SKUs individuales
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-[#0A2540]">{log.kitName}</h4>
                      <div className="text-[11px] text-gray-500 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>🏢 {log.branch}</span>
                        <span>📅 Creada: {new Date(log.createdAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</span>
                        {log.dismantledAt && (
                          <span className="text-purple-700 font-semibold">
                            🔓 Cerrada: {new Date(log.dismantledAt).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : log.id)}
                        className="px-3 py-1.5 text-xs bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 font-bold rounded-lg cursor-pointer"
                      >
                        {isExpanded ? '▴ Ocultar Receta' : `▾ Ver Receta (${comps.length}) y Bitácora`}
                      </button>
                      <button
                        type="button"
                        onClick={() => onReuseRecipe(log)}
                        className="px-3 py-1.5 text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-xs transition cursor-pointer"
                        title="Cargar todos estos SKUs en una nueva canasta para una futura promoción"
                      >
                        🔄 Reutilizar Receta
                      </button>
                      {log.isActiveInCatalog && log.activeItemId && onDismantleActive && (
                        <button
                          type="button"
                          onClick={() => onDismantleActive(log.activeItemId)}
                          className="px-3 py-1.5 text-xs bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-bold rounded-lg cursor-pointer"
                        >
                          🔓 Desarmar
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Métricas de desempeño de la promoción */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-gray-100 border-t border-gray-100 text-center text-xs bg-white">
                    <div className="p-2.5">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">Armadas</span>
                      <strong className="font-mono text-sm text-[#0A2540]">{log.totalAssembled}</strong>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">Vendidas</span>
                      <strong className="font-mono text-sm text-emerald-700">{log.estimatedSold}</strong>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">En Stock</span>
                      <strong className="font-mono text-sm text-blue-700">{log.activeStock}</strong>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">Desarmadas</span>
                      <strong className="font-mono text-sm text-rose-700">{log.totalDismantled}</strong>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">Costo Unit.</span>
                      <strong className="font-mono text-sm text-gray-800">${Number(log.unitCost || 0).toFixed(2)}</strong>
                    </div>
                    <div className="p-2.5">
                      <span className="text-[10px] font-bold uppercase text-gray-400 block">P. Venta</span>
                      <strong className="font-mono text-sm text-emerald-800">
                        {log.salePrice != null ? `$${Number(log.salePrice).toFixed(2)}` : '—'}
                      </strong>
                    </div>
                  </div>

                  {/* Detalle expandido: Receta completa + Eventos */}
                  {isExpanded && (
                    <div className="p-4 border-t border-gray-200 bg-gray-50/60 space-y-4">
                      <div>
                        <h5 className="text-[11px] font-black uppercase text-gray-700 mb-2">
                          Receta de SKUs Individuales ({comps.length} productos por {log.unit})
                        </h5>
                        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-gray-100 text-gray-600 text-[10px] uppercase font-bold">
                              <tr>
                                <th className="p-2">SKU</th>
                                <th className="p-2">Descripción</th>
                                <th className="p-2 text-right">Cant./Canasta</th>
                                <th className="p-2 text-right">Costo Unit.</th>
                                <th className="p-2 text-right">Subtotal</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 font-mono">
                              {comps.map((c, idx) => (
                                <tr key={idx}>
                                  <td className="p-2 font-bold text-[#006EAD]">{c.sku}</td>
                                  <td className="p-2 font-sans text-gray-800">{c.name}</td>
                                  <td className="p-2 text-right font-bold">{c.qtyPerKit} {c.unit}</td>
                                  <td className="p-2 text-right text-gray-600">${Number(c.unitCost || 0).toFixed(2)}</td>
                                  <td className="p-2 text-right font-bold text-gray-900">
                                    ${((Number(c.qtyPerKit) || 0) * (Number(c.unitCost) || 0)).toFixed(2)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {events.length > 0 && (
                        <div>
                          <h5 className="text-[11px] font-black uppercase text-gray-700 mb-2">
                            Bitácora de Trazabilidad (Armados y Desarmados)
                          </h5>
                          <div className="space-y-1.5">
                            {events.map((ev, idx) => (
                              <div key={idx} className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs flex flex-wrap justify-between items-center gap-2">
                                <div className="flex items-center gap-2">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    ev.type.includes('DESARMADO')
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}>
                                    {ev.type.replace(/_/g, ' ')}
                                  </span>
                                  <span className="font-mono font-bold text-[#006EAD]">{ev.refCode}</span>
                                  <span className="text-gray-700">{ev.note}</span>
                                </div>
                                <span className="text-[11px] text-gray-400 font-mono">
                                  {ev.quantity} {log.unit} • {new Date(ev.timestamp).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="px-5 py-3 border-t bg-gray-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-lg cursor-pointer"
          >
            Cerrar Historial
          </button>
        </div>
      </div>
    </div>
  );
}
