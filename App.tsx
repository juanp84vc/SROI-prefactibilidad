import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Calculator, 
  RefreshCcw, 
  TrendingUp, 
  DollarSign, 
  PieChart as PieChartIcon,
  Printer,
  FileText,
  Save,
  FolderOpen,
  X,
  Clock,
  ArrowRight
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

import { Card } from './components/Card';
import { Button } from './components/Button';
import { Input } from './components/Input';
import { SliderSelect } from './components/SliderSelect';
import { GeminiAssistant } from './components/GeminiAssistant';
import { formatCurrency } from './utils/formatters';
import { Project, Stakeholder, SelectOption } from './types';

// Interface for Saved Projects
interface SavedProject {
  id: string;
  name: string;
  updatedAt: string;
  projectData: Project;
  stakeholdersData: Stakeholder[];
}

const App: React.FC = () => {
  // --- STATE ---
  const [project, setProject] = useState<Project>({
    name: "Nuevo Proyecto Social",
    investment: 10000000,
    duration: 3,
    discountRate: 12
  });

  const [stakeholders, setStakeholders] = useState<Stakeholder[]>([
    {
      id: 1,
      name: "Beneficiarios Directos",
      outcomes: [
        {
          id: 101,
          desc: "Mejora en ingresos",
          quantity: 50,
          proxyValue: 500000,
          duration: 3,
          deadweight: 0.2,    
          attribution: 0.8,   
          dropOff: 0.1        
        }
      ]
    }
  ]);

  const [activeTab, setActiveTab] = useState<'input' | 'results'>('input');
  
  // Project Manager State
  const [showProjectManager, setShowProjectManager] = useState(false);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // --- CONSTANTS ---
  const deadweightOptions: SelectOption[] = [
    { value: 0.50, label: "Alto", desc: "Hubiera pasado igual (50%)" },
    { value: 0.25, label: "Medio", desc: "Influencia parcial (25%)" },
    { value: 0.10, label: "Bajo", desc: "Casi imposible sin nosotros (10%)" }
  ];

  const attributionOptions: SelectOption[] = [
    { value: 0.25, label: "Baja", desc: "Somos un actor menor (25%)" },
    { value: 0.50, label: "Media", desc: "Esfuerzo compartido (50%)" },
    { value: 0.85, label: "Alta", desc: "Somos el actor principal (85%)" }
  ];

  const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  // --- LOAD SAVED PROJECTS ON MOUNT ---
  useEffect(() => {
    const stored = localStorage.getItem('sroi_projects');
    if (stored) {
      try {
        setSavedProjects(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse saved projects");
      }
    }
  }, []);

  // --- CALCULATIONS ---
  const calculations = useMemo(() => {
    let totalPresentValue = 0;
    const totalImpactByStakeholder: { name: string; value: number }[] = [];

    stakeholders.forEach(st => {
      let stValue = 0;
      st.outcomes.forEach(oc => {
        // 1. Gross Value
        const grossValue = oc.quantity * oc.proxyValue;

        // 2. Net Impact Year 1
        const netImpactYear1 = grossValue * oc.attribution * (1 - oc.deadweight);

        // 3. Projection and Discounting
        let outcomePresentValue = 0;
        
        for (let year = 1; year <= Math.min(oc.duration, project.duration); year++) {
            // Drop off logic
            const dropOffFactor = Math.pow(1 - oc.dropOff, year - 1);
            const yearValue = netImpactYear1 * dropOffFactor;
            
            // Discount Factor logic
            const discountFactor = Math.pow(1 + (project.discountRate / 100), year);
            
            outcomePresentValue += yearValue / discountFactor;
        }
        stValue += outcomePresentValue;
      });
      
      totalImpactByStakeholder.push({
        name: st.name,
        value: stValue
      });
      totalPresentValue += stValue;
    });

    const sroiRatio = project.investment > 0 ? totalPresentValue / project.investment : 0;
    
    return {
      totalPresentValue,
      sroiRatio,
      netValue: totalPresentValue - project.investment,
      byStakeholder: totalImpactByStakeholder
    };
  }, [project, stakeholders]);

  // --- PROJECT MANAGER HANDLERS ---
  
  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleNewProject = () => {
    if (window.confirm("¿Estás seguro? Se perderán los cambios no guardados.")) {
      setProject({
        name: "Nuevo Proyecto Social",
        investment: 10000000,
        duration: 3,
        discountRate: 12
      });
      setStakeholders([]);
      setActiveTab('input');
      showNotification("Nuevo proyecto creado");
    }
  };

  const handleSaveProject = () => {
    const newProject: SavedProject = {
      id: Date.now().toString(), // Simple ID
      name: project.name,
      updatedAt: new Date().toISOString(),
      projectData: project,
      stakeholdersData: stakeholders
    };

    // Check if update or new based on name (simple check)
    const existingIndex = savedProjects.findIndex(p => p.name === project.name);
    let updatedList;
    
    if (existingIndex >= 0) {
       // Update existing
       updatedList = [...savedProjects];
       updatedList[existingIndex] = newProject;
    } else {
       // Add new
       updatedList = [newProject, ...savedProjects];
    }

    setSavedProjects(updatedList);
    localStorage.setItem('sroi_projects', JSON.stringify(updatedList));
    showNotification("Proyecto guardado exitosamente");
  };

  const handleLoadProject = (saved: SavedProject) => {
    if (window.confirm(`¿Cargar "${saved.name}"? Se perderán los cambios actuales no guardados.`)) {
      setProject(saved.projectData);
      setStakeholders(saved.stakeholdersData);
      setShowProjectManager(false);
      setActiveTab('input');
      showNotification("Proyecto cargado");
    }
  };

  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("¿Eliminar este proyecto guardado? No se puede deshacer.")) {
      const updatedList = savedProjects.filter(p => p.id !== id);
      setSavedProjects(updatedList);
      localStorage.setItem('sroi_projects', JSON.stringify(updatedList));
    }
  };

  // --- EXPORT HANDLERS ---
  const handleExportCSV = () => {
    const headers = [
      "Grupo de Interes",
      "Descripcion del Impacto",
      "Cantidad",
      "Valor Proxy",
      "Deadweight (%)",
      "Atribucion (%)",
      "Duracion (Anios)",
      "Valor Presente Neto (Estimado)"
    ];

    const rows = stakeholders.flatMap(st => 
      st.outcomes.map(oc => {
        // Calculate simple NPV contribution for this outcome
        let val = 0;
        const netImpactYear1 = oc.quantity * oc.proxyValue * oc.attribution * (1 - oc.deadweight);
        for (let i = 1; i <= Math.min(oc.duration, project.duration); i++) {
             val += netImpactYear1 * Math.pow(1 - oc.dropOff, i - 1) / Math.pow(1 + project.discountRate/100, i);
        }
        return [
          `"${st.name}"`,
          `"${oc.desc}"`,
          oc.quantity,
          oc.proxyValue,
          (oc.deadweight * 100).toFixed(0),
          (oc.attribution * 100).toFixed(0),
          oc.duration,
          val.toFixed(2)
        ].join(",");
      })
    );

    const csvContent = [
      "sep=,",
      `"PROYECTO: ${project.name}"`,
      `"INVERSION: ${project.investment}"`, 
      `"SROI RATIO: ${calculations.sroiRatio.toFixed(2)}"`,
      `"VALOR PRESENTE NETO: ${calculations.netValue.toFixed(2)}"`,
      "",
      headers.join(","),
      ...rows
    ].join("\n");

    // Add BOM for Excel UTF-8 compatibility
    const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `SROI_${project.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    setActiveTab('results');
    // Small timeout to allow tab switch and chart rendering before print dialog opens
    setTimeout(() => {
      window.print();
    }, 500);
  };

  // --- HANDLERS ---
  const addStakeholder = () => {
    setStakeholders([...stakeholders, {
      id: Date.now(),
      name: "Nuevo Grupo de Interés",
      outcomes: []
    }]);
  };

  const addOutcome = (stakeholderId: number) => {
    setStakeholders(stakeholders.map(st => {
      if (st.id === stakeholderId) {
        return {
          ...st,
          outcomes: [...st.outcomes, {
            id: Date.now(),
            desc: "Nuevo Impacto",
            quantity: 1,
            proxyValue: 0,
            duration: project.duration, // Default to project duration
            deadweight: 0.25,
            attribution: 0.50,
            dropOff: 0.10
          }]
        };
      }
      return st;
    }));
  };

  const updateOutcome = (stId: number, ocId: number, field: string, value: string | number) => {
    setStakeholders(stakeholders.map(st => {
      if (st.id === stId) {
        return {
          ...st,
          outcomes: st.outcomes.map(oc => 
            oc.id === ocId ? { ...oc, [field]: value } : oc
          )
        };
      }
      return st;
    }));
  };

  const deleteOutcome = (stId: number, ocId: number) => {
    setStakeholders(stakeholders.map(st => {
      if (st.id === stId) {
        return {
          ...st,
          outcomes: st.outcomes.filter(oc => oc.id !== ocId)
        };
      }
      return st;
    }));
  };

  const deleteStakeholder = (stId: number) => {
      setStakeholders(stakeholders.filter(st => st.id !== stId));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-800 relative">
      
      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-24 right-6 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-top-2">
          {notification}
        </div>
      )}

      {/* Project Manager Modal */}
      {showProjectManager && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200 no-print">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <div>
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <FolderOpen className="text-indigo-600" /> Mis Proyectos
                </h2>
                <p className="text-sm text-gray-500">Guardados en este navegador</p>
              </div>
              <button onClick={() => setShowProjectManager(false)} className="text-gray-400 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              {savedProjects.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <FolderOpen size={48} className="mx-auto mb-4 opacity-20" />
                  <p>No tienes proyectos guardados aún.</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {savedProjects.map((p) => (
                    <div 
                      key={p.id} 
                      onClick={() => handleLoadProject(p)}
                      className="border border-gray-200 rounded-xl p-4 hover:border-indigo-500 hover:shadow-md cursor-pointer transition-all group bg-white"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-gray-800 group-hover:text-indigo-700">{p.name}</h3>
                          <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                            <span className="flex items-center gap-1"><Clock size={12} /> {new Date(p.updatedAt).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1"><DollarSign size={12} /> Inversión: {formatCurrency(p.projectData.investment)}</span>
                          </div>
                        </div>
                        <button 
                          onClick={(e) => handleDeleteProject(p.id, e)}
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
              <Button variant="secondary" onClick={() => setShowProjectManager(false)}>Cerrar</Button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-700 to-indigo-900 text-white p-4 shadow-lg sticky top-0 z-40 print:static print:shadow-none print:bg-none print:text-slate-900 print:p-0 print:mb-8">
        <div className="max-w-7xl mx-auto flex flex-col gap-4">
          
          {/* Top Row: Title and Main Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-3">
                <Calculator className="text-indigo-300 print:text-indigo-700" /> Estimador SROI
              </h1>
            </div>
            
            <div className="flex items-center gap-2 no-print overflow-x-auto pb-1 md:pb-0">
               
               {/* Project Management Buttons */}
               <div className="flex bg-indigo-800/50 rounded-lg p-1 border border-indigo-600/30 mr-2">
                  <button
                    onClick={handleNewProject}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-indigo-100 hover:bg-indigo-700/50 rounded-md transition-colors"
                    title="Borrar todo y empezar nuevo"
                  >
                    <Plus size={16} /> <span className="hidden sm:inline">Nuevo</span>
                  </button>
                  <div className="w-px bg-indigo-500/30 mx-1 my-1"></div>
                  <button
                    onClick={() => setShowProjectManager(true)}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-indigo-100 hover:bg-indigo-700/50 rounded-md transition-colors"
                    title="Ver mis proyectos guardados"
                  >
                    <FolderOpen size={16} /> <span className="hidden sm:inline">Mis Proyectos</span>
                  </button>
                  <button
                    onClick={handleSaveProject}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm rounded-md transition-colors ml-1"
                    title="Guardar progreso actual"
                  >
                    <Save size={16} /> <span className="hidden sm:inline">Guardar</span>
                  </button>
               </div>

               {/* Export Buttons */}
               <div className="flex gap-1">
                 <button 
                    onClick={handleExportCSV} 
                    className="p-2 bg-indigo-800/50 hover:bg-indigo-700 rounded-lg text-indigo-100 transition-colors"
                    title="Descargar datos (CSV)"
                 >
                    <FileText size={18} />
                 </button>
                 <button 
                    onClick={handlePrintPDF} 
                    className="p-2 bg-indigo-800/50 hover:bg-indigo-700 rounded-lg text-indigo-100 transition-colors"
                    title="Imprimir Reporte / Guardar PDF"
                 >
                    <Printer size={18} />
                 </button>
               </div>
            </div>
          </div>

          {/* Bottom Row: Navigation Tabs */}
          <div className="flex no-print">
             <div className="flex gap-1 bg-indigo-800/30 p-1 rounded-lg">
               <button 
                 onClick={() => setActiveTab('input')}
                 className={`px-6 py-2 rounded-md text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'input' ? 'bg-white text-indigo-900 shadow-md' : 'text-indigo-200 hover:bg-indigo-700/30'}`}
               >
                 <FileText size={16} /> 1. Datos
               </button>
               <button 
                 onClick={() => setActiveTab('results')}
                 className={`px-6 py-2 rounded-md text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'results' ? 'bg-white text-indigo-900 shadow-md' : 'text-indigo-200 hover:bg-indigo-700/30'}`}
               >
                 <PieChartIcon size={16} /> 2. Resultados
               </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 pb-20">
        
        {activeTab === 'input' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
            
            {/* LEFT COLUMN: General Configuration */}
            <div className="lg:col-span-1 space-y-6">
              <div className="sticky top-36 space-y-6">
                <Card className="p-6 border-l-4 border-l-indigo-500 print-break-inside-avoid">
                    <h2 className="text-lg font-bold text-gray-800 mb-5 flex items-center gap-2 border-b pb-3 border-gray-100">
                    <RefreshCcw size={18} className="text-indigo-500" /> Configuración Base
                    </h2>
                    <Input 
                    label="Nombre del Proyecto" 
                    value={project.name} 
                    onChange={(e) => setProject({...project, name: e.target.value})} 
                    />
                    <Input 
                    label="Inversión Total (COP)" 
                    type="number"
                    prefix="$"
                    value={project.investment} 
                    onChange={(e) => setProject({...project, investment: parseFloat(e.target.value) || 0})}
                    helpText="Presupuesto total estimado para ejecutar el proyecto."
                    />
                    <div className="grid grid-cols-2 gap-4">
                    <Input 
                        label="Duración (Años)" 
                        type="number"
                        value={project.duration} 
                        onChange={(e) => setProject({...project, duration: parseInt(e.target.value) || 1})}
                    />
                    <Input 
                        label="Tasa Descuento (%)" 
                        type="number"
                        value={project.discountRate} 
                        onChange={(e) => setProject({...project, discountRate: parseFloat(e.target.value) || 0})}
                        helpText="Porcentaje que pierde valor el dinero cada año (IPC + Riesgo). Usualmente 12% en proyectos sociales."
                    />
                    </div>
                    
                    <div className="mt-6 pt-6 border-t border-gray-100">
                        <div className="bg-slate-50 rounded-xl p-5 text-center border border-slate-200 shadow-inner">
                            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">SROI Preliminar</span>
                            <span className={`text-4xl font-bold ${calculations.sroiRatio >= 1 ? 'text-emerald-600' : 'text-rose-500'}`}>
                                {calculations.sroiRatio.toFixed(2)}:1
                            </span>
                            <span className="text-xs text-slate-500 block mt-2 font-medium">
                                {calculations.sroiRatio >= 1 ? '✅ El proyecto crea valor' : '⚠️ El proyecto destruye valor'}
                            </span>
                        </div>
                    </div>
                </Card>
                <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 text-sm text-indigo-800 no-print">
                    <p className="font-semibold mb-1">💡 Consejo de experto</p>
                    <p>Para un análisis de pre-factibilidad robusto, enfócate en los 2 o 3 resultados más importantes por stakeholder. No intentes medirlo todo aún.</p>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Stakeholders & Outcomes */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center bg-white p-4 rounded-lg border border-gray-200 shadow-sm no-print">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">Mapa de Impacto</h2>
                    <p className="text-sm text-gray-500">Define quiénes cambian y cómo.</p>
                </div>
                <Button onClick={addStakeholder} icon={Plus}>Nuevo Stakeholder</Button>
              </div>

              <div className="space-y-6">
                {stakeholders.map((st, sIndex) => (
                    <Card key={st.id} className="overflow-hidden border-t-4 border-t-indigo-400 transition-all hover:shadow-md print-break-inside-avoid">
                    {/* Stakeholder Header */}
                    <div className="bg-gray-50 p-5 border-b border-gray-200 flex flex-wrap gap-3 items-center justify-between">
                        <div className="flex-1 min-w-[200px]">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Grupo de Interés</label>
                            <input 
                                type="text" 
                                value={st.name}
                                onChange={(e) => {
                                    const newSt = [...stakeholders];
                                    newSt[sIndex].name = e.target.value;
                                    setStakeholders(newSt);
                                }}
                                className="w-full bg-transparent text-lg font-bold text-indigo-900 focus:outline-none border-b border-dashed border-gray-300 focus:border-indigo-500 transition-colors py-1"
                            />
                        </div>
                        <div className="flex items-center gap-3 no-print">
                            <Button 
                                variant="secondary" 
                                className="text-xs py-1.5 px-3 h-9"
                                onClick={() => addOutcome(st.id)}
                                icon={Plus}
                            >
                                Impacto
                            </Button>
                            <button 
                                onClick={() => deleteStakeholder(st.id)}
                                className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-md transition-colors"
                                title="Eliminar Stakeholder"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Outcomes List */}
                    <div className="p-5 space-y-6 bg-white">
                        {st.outcomes.length === 0 && (
                            <div className="text-center py-12 px-4 text-gray-400 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                                <p className="font-medium">No hay impactos definidos para este grupo.</p>
                                <p className="text-sm mt-1">Haz clic en "Impacto" para agregar un cambio medible.</p>
                            </div>
                        )}
                        {st.outcomes.map((oc) => (
                        <div key={oc.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative group print:shadow-none print:border-slate-300">
                            <button 
                                onClick={() => deleteOutcome(st.id, oc.id)}
                                className="absolute top-3 right-3 text-gray-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded transition-colors opacity-0 group-hover:opacity-100 no-print"
                                title="Eliminar Impacto"
                            >
                                <Trash2 size={16} />
                            </button>
                            
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
                                <div className="md:col-span-6">
                                    <Input 
                                        label="Descripción del Cambio (Outcome)" 
                                        placeholder="Ej. Aumento de ingresos, Mejora en salud mental"
                                        value={oc.desc}
                                        onChange={(e) => updateOutcome(st.id, oc.id, 'desc', e.target.value)}
                                    />
                                </div>
                                <div className="md:col-span-3">
                                    <Input 
                                        label="Cantidad" 
                                        type="number"
                                        helpText="Número de personas que experimentan este cambio."
                                        value={oc.quantity}
                                        onChange={(e) => updateOutcome(st.id, oc.id, 'quantity', parseFloat(e.target.value))}
                                    />
                                </div>
                                <div className="md:col-span-3">
                                    <Input 
                                        label="Valor Proxy ($)" 
                                        type="number"
                                        prefix="$"
                                        helpText="Valor monetario estimado por unidad."
                                        value={oc.proxyValue}
                                        onChange={(e) => updateOutcome(st.id, oc.id, 'proxyValue', parseFloat(e.target.value))}
                                    />
                                </div>
                            </div>

                            {/* Filtros SROI Simplificados */}
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 print:bg-white print:border-slate-200">
                                <h4 className="text-xs font-bold text-slate-500 uppercase mb-4 flex items-center gap-2">
                                    <TrendingUp size={14} /> Filtros de Realidad (Ajustes SROI)
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <SliderSelect 
                                        label="Deadweight (Peso Muerto)"
                                        helpText="¿Qué parte de este cambio hubiera sucedido de todos modos sin el proyecto?"
                                        value={oc.deadweight}
                                        onChange={(val) => updateOutcome(st.id, oc.id, 'deadweight', val)}
                                        options={deadweightOptions}
                                    />
                                    <SliderSelect 
                                        label="Atribución"
                                        helpText="¿Qué tanto del éxito se debe exclusivamente a nosotros?"
                                        value={oc.attribution}
                                        onChange={(val) => updateOutcome(st.id, oc.id, 'attribution', val)}
                                        options={attributionOptions}
                                    />
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-gray-500 mt-3 pt-3 border-t border-gray-200 gap-2">
                                    <span className="bg-gray-200/50 px-2 py-1 rounded">Duración: <strong>{project.duration} años</strong> (Global)</span>
                                    <span className="text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full font-semibold border border-indigo-100 print:text-black print:bg-transparent print:border-none print:p-0">
                                        Impacto Neto (Año 1): {formatCurrency(oc.quantity * oc.proxyValue * oc.attribution * (1 - oc.deadweight))}
                                    </span>
                                </div>
                            </div>
                        </div>
                        ))}
                    </div>
                    </Card>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'results' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Scorecards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-8 flex flex-col items-center justify-center text-center bg-gradient-to-br from-indigo-600 to-purple-700 text-white border-none shadow-xl relative overflow-hidden print:bg-none print:text-black print:border print:border-slate-300">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-white/20 to-transparent no-print"></div>
                        <h3 className="text-indigo-200 font-medium uppercase tracking-wider text-xs mb-2 print:text-slate-500">Ratio SROI Final</h3>
                        <div className="text-7xl font-bold my-2 tracking-tight">{calculations.sroiRatio.toFixed(2)}:1</div>
                        <p className="text-indigo-100 text-sm px-4 mt-2 print:text-slate-600">
                            Por cada $1 invertido, se generan <strong>{formatCurrency(calculations.sroiRatio)}</strong> de valor social.
                        </p>
                    </Card>
                    
                    <Card className="p-6 flex flex-col justify-between hover:border-indigo-200 transition-colors print:border-slate-300">
                        <div>
                            <div className="flex justify-between items-end mb-2">
                                <span className="text-gray-500 text-sm font-medium uppercase tracking-wide">Valor Social Presente (VSP)</span>
                                <div className="bg-green-100 p-2 rounded-full no-print">
                                    <DollarSign className="text-green-600" size={20} />
                                </div>
                            </div>
                            <div className="text-4xl font-bold text-gray-800 mt-2">{formatCurrency(calculations.totalPresentValue)}</div>
                        </div>
                        <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Inversión Total:</span>
                                <span className="font-medium text-gray-900">{formatCurrency(project.investment)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Valor Neto (VAN):</span>
                                <span className={`font-bold ${calculations.netValue > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatCurrency(calculations.netValue)}
                                </span>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 flex flex-col justify-between hover:border-indigo-200 transition-colors print:border-slate-300">
                        <div>
                            <h3 className="text-gray-700 font-bold mb-4 flex items-center gap-2">
                                <TrendingUp size={18} className="text-indigo-500" /> Análisis de Sensibilidad
                            </h3>
                            <p className="text-xs text-gray-500 mb-4">Proyección rápida variando resultados en ±20%.</p>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100 text-sm print:border-slate-200">
                                    <span className="text-red-700 font-medium print:text-black">Pesimista (-20%)</span>
                                    <span className="font-bold text-red-800 print:text-black">{(calculations.sroiRatio * 0.8).toFixed(2)}:1</span>
                                </div>
                                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg border border-green-100 text-sm print:border-slate-200">
                                    <span className="text-green-700 font-medium print:text-black">Optimista (+20%)</span>
                                    <span className="font-bold text-green-800 print:text-black">{(calculations.sroiRatio * 1.2).toFixed(2)}:1</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Gráficos */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print-break-inside-avoid">
                    <Card className="p-6 min-h-[450px] flex flex-col print:border-slate-300">
                        <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <PieChartIcon size={20} className="text-indigo-500" /> Distribución del Valor por Stakeholder
                        </h3>
                        <div className="flex-grow">
                            <ResponsiveContainer width="100%" height="100%" minHeight={300}>
                                <PieChart>
                                    <Pie
                                        data={calculations.byStakeholder}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={80}
                                        outerRadius={120}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {calculations.byStakeholder.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        formatter={(value: number) => formatCurrency(value)}
                                        contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36}/>
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card className="p-8 bg-white print:border-slate-300">
                         <h3 className="text-xl font-bold text-gray-800 mb-4">Interpretación de Prefactibilidad</h3>
                         <div className="prose prose-sm text-gray-600 max-w-none space-y-4">
                             <p className="text-base leading-relaxed">
                                 Basado en los datos ingresados, este proyecto muestra un <strong className={calculations.sroiRatio > 1 ? "text-green-600" : "text-red-600"}>{calculations.sroiRatio > 1 ? 'retorno social positivo' : 'retorno social negativo'}</strong>.
                                 Esto significa que el valor generado para la sociedad {calculations.sroiRatio > 1 ? 'supera' : 'no alcanza a cubrir'} los costos de inversión.
                             </p>
                             
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
                                 <div className="bg-blue-50 p-4 rounded-lg print:border print:border-slate-200 print:bg-white">
                                     <h4 className="font-bold text-blue-800 text-xs uppercase mb-2 print:text-black">Deadweight Promedio</h4>
                                     <p className="text-sm">El ajuste por peso muerto indica que el proyecto está abordando una necesidad que {calculations.sroiRatio > 2 ? 'difícilmente se solucionaría sola' : 'podría tener otras soluciones naturales'} en el mercado.</p>
                                 </div>
                                 <div className="bg-purple-50 p-4 rounded-lg print:border print:border-slate-200 print:bg-white">
                                     <h4 className="font-bold text-purple-800 text-xs uppercase mb-2 print:text-black">Rol del Proyecto</h4>
                                     <p className="text-sm">La atribución sugiere que su organización actúa como un {calculations.sroiRatio > 1.5 ? 'agente principal de cambio' : 'colaborador dentro de un ecosistema más amplio'}.</p>
                                 </div>
                             </div>

                             <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded mt-6 print:border-slate-400 print:bg-white">
                                 <div className="flex gap-2">
                                    <div className="flex-shrink-0">
                                        <svg className="h-5 w-5 text-amber-400 print:text-slate-500" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-sm text-amber-800 font-medium print:text-black">
                                            Nota para Inversores
                                        </p>
                                        <p className="text-xs text-amber-700 mt-1 print:text-slate-600">
                                            Estas cifras son estimaciones de prefactibilidad. Se recomienda validar los "Valores Proxy" con estudios de mercado primarios antes de pasar a la fase de inversión definitiva.
                                        </p>
                                    </div>
                                 </div>
                             </div>
                         </div>
                    </Card>
                </div>
            </div>
        )}

        <GeminiAssistant project={project} stakeholders={stakeholders} />
      </main>
    </div>
  );
};

export default App;