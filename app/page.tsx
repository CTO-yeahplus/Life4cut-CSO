"use client";

import React, { useState, useRef } from 'react';
import { 
  Globe2, TrendingUp, ArrowUpRight, ChevronRight, 
  Download, Loader2, X, CheckCircle2, Target, AlertCircle, 
  Palette, Crown, Sparkles, Store, Layers, Calendar, PieChart, BarChart3,
  MapPin, Lightbulb
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

// ----------------------------------------------------------------------
// 1. TYPES & INTERFACES
// ----------------------------------------------------------------------
type PeriodType = 'Monthly' | 'Quarterly' | 'Semi-Annual' | 'Annual';
type TabType = 'store' | 'ip';

interface ReportData {
  id: string;
  label: string;
  type: PeriodType;
  updatedAt: string;
  store: {
    kpi: any;
    chart: any[];
    chartKeyword: string; // [NEW] 그래프 요약 키워드
    topList?: any[];
    winningFrames?: any[];
    strategy: any;
  };
  ip: {
    kpi: any;
    chart: any[];
    chartKeyword: string; // [NEW] 그래프 요약 키워드
    topList?: any[];
    winningFrames?: any[];
    strategy: any;
  };
  insights: any[];
}

// ----------------------------------------------------------------------
// 2. DATABASE
// ----------------------------------------------------------------------
const REPORT_DATABASE: Record<string, ReportData> = {
  '2026-01': {
    id: '2026-01',
    label: 'January 2026',
    type: 'Monthly',
    updatedAt: 'Feb 2, 2026',
    store: {
      kpi: {
        title: "Total Global Revenue", value: "3.76", unit: "B", growth: "+12.5%",
        sharePrimary: { label: "Overseas", value: 71.4, color: "bg-blue-600" },
        shareSecondary: { label: "Domestic", value: 28.6, color: "bg-gray-400" }
      },
      chart: [
        { name: 'KR', value: 10.7, fullName: 'Korea' },
        { name: 'PH', value: 8.7, fullName: 'Philippines' },
        { name: 'US', value: 7.1, fullName: 'USA' },
        { name: 'VN', value: 2.7, fullName: 'Vietnam' },
        { name: 'UK', value: 1.8, fullName: 'UK' },
      ],
      chartKeyword: "🌏 Overseas 71%", // [NEW] Store 요약
      topList: [
        { rank: 1, name: "인생네컷", sales: "23.4억", color: "bg-pink-500" },
        { rank: 2, name: "젤리크루", sales: "3.2억", color: "bg-yellow-400" },
        { rank: 3, name: "스페셜프레임", sales: "2.9억", color: "bg-purple-500" },
        { rank: 4, name: "사계", sales: "0.5억", color: "bg-green-400" },
        { rank: 5, name: "낭만고앵이", sales: "0.4억", color: "bg-gray-500" },
      ],
      strategy: {
        title: "Scale Up Strategy", subtitle: "Philippines & USA", color: "text-blue-500", bgAccent: "bg-blue-500",
        items: [
          { title: "필리핀 모델 확장", desc: "베트남, 태국에 성공 방정식 이식" },
          { title: "북미 공격적 투자", desc: "마케팅 예산 40% 할당" }
        ],
        detailedPlan: [
          { region: "SEA", title: "Copy & Paste", action: "필리핀 모델 이식", goal: "베트남 월 5억", icon: <Target className="w-5 h-5 text-blue-500" /> },
          { region: "NA", title: "Scale-up", action: "직영점 확대", goal: "북미 월 10억", icon: <TrendingUp className="w-5 h-5 text-green-500" /> }
        ]
      }
    },
    ip: {
      kpi: {
        title: "Total IP Revenue", value: "2.34", unit: "B", growth: "Core IP",
        sharePrimary: { label: "Philippines", value: 35.1, color: "bg-blue-600" },
        shareSecondary: { label: "Korea", value: 22.8, color: "bg-gray-400" }
      },
      chart: [
        { name: 'PH', value: 8.2, fullName: 'Philippines' },
        { name: 'KR', value: 5.3, fullName: 'Korea' },
        { name: 'US', value: 2.2, fullName: 'USA' },
        { name: 'VN', value: 2.1, fullName: 'Vietnam' },
        { name: 'UK', value: 0.9, fullName: 'UK' },
      ],
      chartKeyword: "🏆 PH Overtakes KR", // [NEW] IP 요약 (필리핀 1위)
      topList: [],
      winningFrames: [
        { country: "Global / KR / US / PH", frame: "Black Frame", desc: "시크 & 모던 무드 선호", colorClass: "bg-black", textColor: "text-white" },
        { country: "Vietnam (VN)", frame: "White Frame", desc: "밝고 깨끗한 이미지 선호", colorClass: "bg-white border border-gray-200", textColor: "text-gray-900" },
        { country: "United Kingdom (UK)", frame: "Milky Rosy", desc: "감성적이고 낭만적인 무드", colorClass: "bg-pink-200", textColor: "text-pink-900" },
      ],
      strategy: {
        title: "Localization Focus", subtitle: "Product & Design", color: "text-pink-500", bgAccent: "bg-pink-500",
        items: [
          { title: "Best Sellers 재고", desc: "Top 5 프레임 집중 관리" },
          { title: "국가별 취향 저격", desc: "베트남(White) vs 영국(Rosy)" }
        ],
        detailedPlan: [
          { region: "PH", title: "Dominance", action: "블랙 프레임 한정판", goal: "월 10억", icon: <Crown className="w-5 h-5 text-yellow-500" /> },
          { region: "Global", title: "Localization", action: "컬러 마케팅", goal: "점유율 50%", icon: <Palette className="w-5 h-5 text-pink-500" /> }
        ]
      }
    },
    insights: [
      { title: "Structural Shift", content: "해외 매출 비중이 71.4%를 돌파하며 글로벌 기업으로 전환.", badge: "Key Update" },
      { title: "Philippines No.1", content: "필리핀이 한국을 제치고 단일 국가 매출 1위 등극.", badge: "Opportunity" }
    ]
  },
  '2026-02': {
    id: '2026-02',
    label: 'February 2026',
    type: 'Monthly',
    updatedAt: 'Mar 2, 2026',
    store: {
      kpi: { title: "Total Global Revenue", value: "4.12", unit: "B", growth: "+9.5%", sharePrimary: { label: "Overseas", value: 73.0, color: "bg-blue-600" } },
      chart: [
        { name: 'PH', value: 9.5, fullName: 'Philippines' },
        { name: 'KR', value: 10.5, fullName: 'Korea' },
        { name: 'US', value: 8.2, fullName: 'USA' },
        { name: 'VN', value: 3.1, fullName: 'Vietnam' },
        { name: 'UK', value: 2.0, fullName: 'UK' },
      ],
      chartKeyword: "💝 Valentine Boost", // [NEW] 2월 요약
      topList: [],
      strategy: { title: "Seasonality", subtitle: "Valentine", color: "text-red-500", bgAccent: "bg-red-500", items: [], detailedPlan: [] }
    },
    ip: { 
      kpi: { title: "Total IP Revenue", value: "2.80", unit: "B", growth: "+15%", sharePrimary: { label: "PH", value: 38, color: "bg-blue-600" } },
      chart: [], 
      chartKeyword: "📈 Seasonal High", 
      topList: [], winningFrames: [], strategy: { title: "", subtitle:"", color:"", bgAccent:"", items:[], detailedPlan:[] } 
    },
    insights: []
  },
  '2026-Q1': {
    id: '2026-Q1',
    label: 'Q1 2026 (Forecast)',
    type: 'Quarterly',
    updatedAt: 'Apr 1, 2026',
    store: {
      kpi: { title: "Q1 Total Revenue", value: "12.5", unit: "B", growth: "Target Hit", sharePrimary: { label: "Overseas", value: 75.0, color: "bg-purple-600" } },
      chart: [
        { name: 'PH', value: 28.5, fullName: 'Philippines' },
        { name: 'KR', value: 32.1, fullName: 'Korea' },
        { name: 'US', value: 22.0, fullName: 'USA' },
        { name: 'VN', value: 8.5, fullName: 'Vietnam' },
        { name: 'UK', value: 5.2, fullName: 'UK' },
      ],
      chartKeyword: "🚀 Expansion Phase", // [NEW] Q1 요약
      topList: [],
      strategy: { title: "Q2 Expansion", subtitle: "New Territories", color: "text-purple-500", bgAccent: "bg-purple-500", items: [], detailedPlan: [] }
    },
    ip: { kpi: { title:"", value:"", unit:"", growth:"", sharePrimary:{label:"", value:0, color:""} }, chart:[], chartKeyword:"", topList:[], strategy:{ title:"", subtitle:"", color:"", bgAccent:"", items:[], detailedPlan:[] } },
    insights: []
  }
};

// ----------------------------------------------------------------------
// COMPONENTS
// ----------------------------------------------------------------------

const SidebarItem = ({ active, label, icon: Icon, onClick }: { active?: boolean, label: string, icon?: any, onClick?: () => void }) => (
  <div 
    onClick={onClick}
    className={`
      flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group
      ${active ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:bg-gray-100/50 hover:text-black'}
    `}
  >
    <div className="flex items-center gap-3">
      {Icon && <Icon className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-gray-400'}`} />}
      <span className="text-sm font-medium tracking-tight">{label}</span>
    </div>
    {active && <ChevronRight className="w-4 h-4 text-gray-400" />}
  </div>
);

const Card = ({ children, className, delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: delay, ease: "easeOut" }}
    className={`
      bg-white rounded-[2rem] p-8 border border-gray-100 shadow-[0_2px_40px_-12px_rgba(0,0,0,0.06)]
      hover:shadow-[0_8px_40px_-12px_rgba(0,0,0,0.1)] transition-shadow duration-300
      ${className}
    `}
  >
    {children}
  </motion.div>
);

const Badge = ({ children, type = 'Monthly' }: { children: React.ReactNode, type?: PeriodType | 'keyword' }) => {
  const colors = {
    'Monthly': 'bg-blue-50 text-blue-600',
    'Quarterly': 'bg-purple-50 text-purple-600',
    'Semi-Annual': 'bg-orange-50 text-orange-600',
    'Annual': 'bg-black text-white',
    'keyword': 'bg-gray-100 text-gray-600 border border-gray-200' // [NEW] Keyword Badge Style
  };
  return (
    <span className={`px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase ${colors[type] || colors['Monthly']}`}>
      {children}
    </span>
  );
};

// ----------------------------------------------------------------------
// MAIN PAGE COMPONENT
// ----------------------------------------------------------------------
export default function DashboardPage() {
  const [selectedReportId, setSelectedReportId] = useState<string>('2026-01');
  const [activeTab, setActiveTab] = useState<TabType>('store');
  const [isDownloading, setIsDownloading] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const report = REPORT_DATABASE[selectedReportId] || REPORT_DATABASE['2026-01'];
  const currentData = activeTab === 'store' ? report.store : report.ip;
  const safeData = currentData.kpi ? currentData : REPORT_DATABASE['2026-01'].store;

  const handleDownloadPDF = async () => {
    if (!dashboardRef.current) return;
    setIsDownloading(true);
    try {
      const dataUrl = await toPng(dashboardRef.current, { cacheBust: true, backgroundColor: '#F5F5F7', pixelRatio: 2 });
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(dataUrl);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${report.label}_${activeTab}_Report.pdf`);
    } catch (error) {
      console.error(error);
      alert("PDF 생성 오류");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F5F5F7] text-gray-900 font-sans selection:bg-blue-100 relative">
      
      {/* Detailed Plan Modal */}
      <AnimatePresence>
        {showPlanModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowPlanModal(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 10 }} className="bg-white rounded-[2rem] w-full max-w-2xl shadow-2xl overflow-hidden relative z-10">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <div><Badge type={report.type}>Confidential</Badge><h3 className="text-2xl font-bold mt-2">Action Plan ({report.label})</h3></div>
                  <button onClick={() => setShowPlanModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-6 h-6 text-gray-500" /></button>
                </div>
                <div className="space-y-4">
                  {safeData.strategy.detailedPlan && safeData.strategy.detailedPlan.map((plan: any, idx: number) => (
                    <div key={idx} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-white rounded-lg shadow-sm border border-gray-100">{plan.icon}</div>
                        <div>
                          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{plan.region}</div>
                          <h4 className="text-lg font-bold text-gray-900 mb-2">{plan.title}</h4>
                          <p className="text-gray-600 text-sm leading-relaxed mb-3">{plan.action}</p>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-semibold">Target: {plan.goal}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end gap-3">
                  <button onClick={() => setShowPlanModal(false)} className="px-5 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">Close</button>
                  <button onClick={() => { alert('승인 요청되었습니다.'); setShowPlanModal(false); }} className="px-5 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-lg shadow-blue-200">Approve Plan</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className="w-64 fixed h-full p-6 flex flex-col border-r border-gray-200/50 hidden md:flex bg-[#F5F5F7]/80 backdrop-blur-xl z-20 overflow-y-auto">
        <div className="mb-8 px-4">
          <div className="w-8 h-8 bg-black rounded-lg mb-4"></div>
          <h1 className="font-semibold text-lg tracking-tight">Strategy Lab</h1>
          <p className="text-xs text-gray-400 font-medium mt-1">CSO Dashboard</p>
        </div>
        <nav className="space-y-6 flex-1">
          <div>
            <div className="px-4 mb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2"><Calendar className="w-3 h-3" /> Monthly</div>
            <div className="space-y-1">
              <SidebarItem label="February 2026" active={selectedReportId === '2026-02'} onClick={() => setSelectedReportId('2026-02')} />
              <SidebarItem label="January 2026" active={selectedReportId === '2026-01'} onClick={() => setSelectedReportId('2026-01')} />
            </div>
          </div>
          <div>
            <div className="px-4 mb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2"><PieChart className="w-3 h-3" /> Quarterly</div>
            <div className="space-y-1">
              <SidebarItem label="Q1 2026 (Fcst)" active={selectedReportId === '2026-Q1'} onClick={() => setSelectedReportId('2026-Q1')} />
            </div>
          </div>
          <div>
            <div className="px-4 mb-2 text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2"><BarChart3 className="w-3 h-3" /> Annual</div>
            <div className="space-y-1"><SidebarItem label="2025 Review" active={false} /></div>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:ml-64">
        <main className="p-6 md:p-12 max-w-7xl mx-auto" ref={dashboardRef}>
          <header className="flex flex-col md:flex-row md:justify-between md:items-end mb-10 gap-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge type={report.type}>{report.type} Review</Badge>
                <span className="text-sm text-gray-400 font-medium">Updated {report.updatedAt}</span>
              </div>
              <div className="space-y-6">
                <motion.h2 key={report.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="text-4xl md:text-5xl font-bold tracking-tighter text-black">
                  {report.label}
                </motion.h2>
                <div className="inline-flex p-1 bg-gray-200/60 rounded-full relative">
                  <button onClick={() => setActiveTab('store')} className={`relative z-10 px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'store' ? 'bg-white text-black shadow-md' : 'text-gray-500 hover:text-black'}`}>
                    <Store className="w-4 h-4" /> Global Sales
                  </button>
                  <button onClick={() => setActiveTab('ip')} className={`relative z-10 px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 flex items-center gap-2 ${activeTab === 'ip' ? 'bg-white text-black shadow-md' : 'text-gray-500 hover:text-black'}`}>
                    <Layers className="w-4 h-4" /> IP Analysis
                  </button>
                </div>
              </div>
            </div>
            <button onClick={handleDownloadPDF} disabled={isDownloading} className={`hidden md:flex items-center gap-2 px-5 py-2.5 bg-black text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-all shadow-lg shadow-gray-200 ${isDownloading ? 'opacity-50' : ''}`}>
              {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Download className="w-4 h-4" /> Download PDF</>}
            </button>
          </header>

          <div key={`${report.id}-${activeTab}`} className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* 1. KPI Card */}
            <Card className="col-span-1 md:col-span-8 relative overflow-hidden group min-h-[320px]" delay={0.1}>
              <div className="absolute top-0 right-0 p-8 opacity-5"><Globe2 className="w-64 h-64 text-blue-600 transform translate-x-16 -translate-y-16" /></div>
              <div className="relative z-10 h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-gray-500 font-medium mb-1">{safeData.kpi.title}</h3>
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-5xl md:text-6xl font-bold tracking-tighter text-black">
                      {report.type === 'Quarterly' ? '$' : '₩'}{safeData.kpi.value}<span className="text-gray-300">{safeData.kpi.unit}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full"><TrendingUp className="w-3 h-3" /> {safeData.kpi.growth}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-auto">
                  <div>
                    <div className="text-sm text-gray-400 mb-2 font-medium flex justify-between"><span className="text-black font-bold">{safeData.kpi.sharePrimary.label}</span><span className="text-blue-600 font-bold">{safeData.kpi.sharePrimary.value}%</span></div>
                    <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden mb-2"><motion.div initial={{ width: 0 }} animate={{ width: `${safeData.kpi.sharePrimary.value}%` }} transition={{ duration: 1.5, ease: "easeOut" }} className={`h-full rounded-full ${safeData.kpi.sharePrimary.color}`} /></div>
                    {safeData.kpi.shareSecondary && (
                      <><div className="text-sm text-gray-400 mb-2 font-medium flex justify-between mt-4"><span>{safeData.kpi.shareSecondary.label}</span><span>{safeData.kpi.shareSecondary.value}%</span></div><div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${safeData.kpi.shareSecondary.value}%` }} transition={{ duration: 1.5, ease: "easeOut" }} className={`h-full rounded-full ${safeData.kpi.shareSecondary.color}`} /></div></>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* 2. Top Rankings / Winning Frames */}
            <Card className="col-span-1 md:col-span-4 overflow-auto" delay={0.2}>
              {activeTab === 'ip' && safeData.winningFrames ? (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-xl tracking-tight">Winning Frames</h3>
                    <Palette className="w-5 h-5 text-pink-500" />
                  </div>
                  <div className="space-y-4">
                    {safeData.winningFrames.map((item: any, idx: number) => (
                      <div key={idx} className="group relative overflow-hidden rounded-2xl p-4 border border-gray-100 hover:shadow-md transition-all">
                        <div className={`absolute top-0 right-0 w-16 h-16 opacity-10 rounded-full blur-xl ${item.colorClass}`}></div>
                        <div className="relative z-10 flex gap-4 items-center">
                          <div className={`w-12 h-12 rounded-full shadow-sm flex-shrink-0 ${item.colorClass}`}></div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <MapPin className="w-3 h-3 text-gray-400" />
                              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{item.country}</span>
                            </div>
                            <h4 className="font-bold text-gray-900 text-sm leading-tight">{item.frame}</h4>
                            <p className="text-xs text-gray-400 mt-1 line-clamp-1">{item.desc}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-xl tracking-tight">{activeTab === 'store' ? 'Top 5 IP Revenue' : 'Best Sellers'}</h3>
                    <Sparkles className="w-5 h-5 text-yellow-500" />
                  </div>
                  <div className="space-y-3">
                    {safeData.topList?.map((item: any) => (
                      <div key={item.rank} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors">
                        <div className="flex items-center gap-3">
                          <span className={`w-6 text-center text-sm font-bold ${item.rank === 1 ? 'text-yellow-500' : 'text-gray-400'}`}>{item.rank}</span>
                          <div className={`w-8 h-8 rounded-full shadow-sm ${item.color}`} />
                          <div><div className="font-bold text-sm text-gray-900">{item.name}</div><div className="text-xs text-gray-400">{item.sales} KRW</div></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>

            {/* 3. Bar Chart with Keyword Badge */}
            <Card className="col-span-1 md:col-span-7 h-[400px]" delay={0.3}>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-xl tracking-tight">Top Markets</h3>
                  {/* [NEW] Keyword Badge Here */}
                  {safeData.chartKeyword && <Badge type="keyword"><Lightbulb className="w-3 h-3 mr-1 inline-block" />{safeData.chartKeyword}</Badge>}
                </div>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={safeData.chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                    <Tooltip cursor={{ fill: '#F3F4F6' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} animationDuration={1500}>
                      {safeData.chart.map((entry: any, index: number) => (<Cell key={`cell-${index}`} fill={index === 0 ? safeData.strategy.bgAccent.replace('bg-', 'text-').replace('500', '600') : '#D1D5DB'} />))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* 4. Strategy Card */}
            <Card className="col-span-1 md:col-span-5 bg-[#111111] text-black h-full relative overflow-hidden flex flex-col border-0" delay={0.4}>
              <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-[80px] opacity-20 pointer-events-none ${safeData.strategy.bgAccent}`}></div>
              <div className="relative z-10 flex-1 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className={`w-2 h-2 rounded-full animate-pulse ${safeData.strategy.bgAccent}`}></div>
                    <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">Core Strategy</span>
                  </div>
                  <h2 className="text-3xl font-bold mb-8 leading-tight">{safeData.strategy.title} <br/><span className={`drop-shadow-[0_0_15px_rgba(255,255,255,0.2)] ${safeData.strategy.color}`}>{safeData.strategy.subtitle}</span></h2>
                  <div className="space-y-3">
                    {safeData.strategy.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-black/100 border border-white/10 hover:bg-black/60 transition-colors">
                        <CheckCircle2 className={`w-5 h-5 mt-0.5 flex-shrink-0 ${safeData.strategy.color}`} />
                        <div><strong className="block text-white text-sm mb-1">{item.title}</strong><p className="text-gray-400 text-xs leading-relaxed">{item.desc}</p></div>
                      </div>
                    ))}
                  </div>
                </div>
                <button onClick={() => setShowPlanModal(true)} className="mt-8 w-full py-4 bg-white text-black hover:bg-gray-200 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-sm">View Detailed Plan <ArrowUpRight className="w-4 h-4" /></button>
              </div>
            </Card>
            
          </div>
        </main>
      </div>
    </div>
  );
}