
import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  MessageSquare, 
  Thermometer, 
  CloudRain, 
  TrendingUp, 
  Droplets, 
  Wind, 
  Leaf, 
  AlertTriangle, 
  Sprout, 
  MapPin, 
  User,
  X,
  Mic,
  MicOff,
  Send,
  Loader2,
  Image as ImageIcon,
  Zap,
  ChevronRight,
  RefreshCw,
  Clock,
  Waves,
  DollarSign,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Globe,
  TrendingDown,
  Navigation
} from 'lucide-react';
import { getFarmingWeather } from './weatherService';
import { analyzeFarmingTask, connectLiveEmergency, decode, decodeAudioData, createPcmBlob } from './geminiService';
import { WeatherData, FeatureResponse, ToolkitFeature, CropPrice } from './types';

// --- Sub-components ---

const WeatherStat = ({ label, value, unit, icon: Icon, color }: any) => (
  <div className="bg-zinc-800/40 border border-zinc-800 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
    <Icon className={`w-5 h-5 mb-2 ${color}`} />
    <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">{label}</span>
    <span className="text-lg font-black text-white">{value}<span className="text-xs text-zinc-500 ml-0.5">{unit}</span></span>
  </div>
);

const MarketLogicModal = ({ weather, onSearch, onClose }: { weather: WeatherData, onSearch: (val: string) => void, onClose: () => void }) => {
  const [search, setSearch] = useState("");
  
  // Dynamic currency detection for global markets
  const getCurrencyData = () => {
    const loc = weather.location.toLowerCase();
    if (loc.includes('india')) return { symbol: '₹', code: 'INR', unit: 'Quintal', label: 'Mandis of India' };
    if (loc.includes('usa') || loc.includes('america') || loc.includes('united states')) return { symbol: '$', code: 'USD', unit: 'Bushel', label: 'US Commodity Exchange' };
    if (loc.includes('kenya')) return { symbol: 'KSh', code: 'KES', unit: '90kg Bag', label: 'Nairobi Market' };
    if (loc.includes('uk') || loc.includes('london') || loc.includes('britain')) return { symbol: '£', code: 'GBP', unit: 'Tonne', label: 'UK Agriculture' };
    if (loc.includes('europe') || loc.includes('germany') || loc.includes('france')) return { symbol: '€', code: 'EUR', unit: 'Tonne', label: 'EU Central Market' };
    if (loc.includes('nigeria')) return { symbol: '₦', code: 'NGN', unit: 'Bag', label: 'Lagos Exchange' };
    if (loc.includes('brazil')) return { symbol: 'R$', code: 'BRL', unit: 'Saca', label: 'Santos Export' };
    if (loc.includes('australia')) return { symbol: 'A$', code: 'AUD', unit: 'Tonne', label: 'Sydney Rural' };
    if (loc.includes('canada')) return { symbol: 'C$', code: 'CAD', unit: 'Bushel', label: 'Winnipeg Exchange' };
    return { symbol: '$', code: 'USD', unit: 'Unit', label: 'Global Trade Hub' };
  };

  const currency = getCurrencyData();

  // Localized mock trends for immediate context
  const getLocalizedMocks = (): CropPrice[] => {
    const loc = weather.location.toLowerCase();
    if (loc.includes('india')) return [
      { name: 'Wheat (Sonalika)', price: '2,450', trend: 'up', change: '+₹45' },
      { name: 'Basmati Rice', price: '6,800', trend: 'stable', change: '₹0' },
      { name: 'Mustard Seeds', price: '5,420', trend: 'up', change: '+₹110' },
      { name: 'Onion (Red)', price: '1,200', trend: 'down', change: '-₹150' }
    ];
    if (loc.includes('kenya')) return [
      { name: 'White Maize', price: '4,200', trend: 'up', change: '+KSh 100' },
      { name: 'Red Beans', price: '12,500', trend: 'down', change: '-KSh 350' },
      { name: 'Tea (Export)', price: '240', trend: 'up', change: '+KSh 12' },
      { name: 'Potatoes', price: '2,800', trend: 'up', change: '+KSh 80' }
    ];
    return [
      { name: 'Corn (Yellow)', price: '4.15', trend: 'up', change: '+$0.05' },
      { name: 'Soybeans', price: '11.82', trend: 'down', change: '-$0.12' },
      { name: 'Winter Wheat', price: '5.40', trend: 'stable', change: '$0.00' },
      { name: 'Cotton (Upland)', price: '0.84', trend: 'up', change: '+$0.01' }
    ];
  };

  const mockCrops = getLocalizedMocks();

  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-zinc-900 w-full max-w-xl rounded-t-[2.5rem] sm:rounded-[2.5rem] border border-zinc-800 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-inner">
               <Globe className="w-6 h-6 text-emerald-400" />
             </div>
             <div>
               <h2 className="text-white font-black text-2xl uppercase tracking-tighter">Market Logic</h2>
               <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mt-0.5">Automated Region: {currency.label}</p>
             </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-zinc-800 rounded-full transition-all active:scale-90"><X className="w-6 h-6 text-zinc-400" /></button>
        </div>

        <div className="p-8 overflow-y-auto space-y-8 scrollbar-hide">
          {/* Search Bar */}
          <div className="space-y-4">
            <h3 className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em] flex items-center gap-2">
              <Search className="w-3 h-3" /> Targeted Price Inquiry
            </h3>
            <div className="relative">
              <Navigation className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500/50" />
              <input 
                type="text"
                placeholder={`Search crop in ${weather.location.split(',')[0]}...`}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-3xl py-6 pl-14 pr-4 text-white focus:border-emerald-500 outline-none font-bold text-sm shadow-inner transition-all"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && search && onSearch(search)}
              />
              {search && (
                <button 
                  onClick={() => onSearch(search)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-emerald-500 text-black px-6 py-3 rounded-2xl text-[10px] font-black uppercase shadow-lg active:scale-95 transition-all flex items-center gap-2"
                >
                  <Zap className="w-3 h-3 fill-black" /> Get Price
                </button>
              )}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-800/30 border border-zinc-800 p-5 rounded-3xl">
              <span className="text-[9px] text-zinc-500 font-black uppercase block mb-1 tracking-widest">Exchange Sync</span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <span className="text-xs font-bold text-white uppercase">{currency.code} Link Active</span>
              </div>
            </div>
            <div className="bg-zinc-800/30 border border-zinc-800 p-5 rounded-3xl">
              <span className="text-[9px] text-zinc-500 font-black uppercase block mb-1 tracking-widest">Arbitrage Risk</span>
              <div className="flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-bold text-white uppercase">Low Volatility</span>
              </div>
            </div>
          </div>

          {/* Trending Prices List */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em]">Nearby Sector Rates</h3>
              <div className="flex items-center gap-2 bg-zinc-800/50 px-4 py-1.5 rounded-full border border-zinc-700">
                <RefreshCw className="w-3 h-3 text-emerald-500 animate-spin-slow" />
                <span className="text-[8px] text-zinc-400 font-black uppercase tracking-widest">Updating...</span>
              </div>
            </div>
            <div className="space-y-4">
              {mockCrops.map((crop, i) => (
                <div key={i} className="bg-zinc-800/40 border border-zinc-800 p-5 rounded-3xl flex items-center justify-between group hover:border-emerald-500/30 transition-all cursor-pointer relative overflow-hidden active:scale-[0.98]" onClick={() => onSearch(crop.name)}>
                  <div className="flex items-center gap-5 relative z-10">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-950 flex items-center justify-center border border-zinc-800 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20 transition-all shadow-md">
                      {crop.trend === 'up' ? <TrendingUp className="w-6 h-6 text-emerald-400" /> : crop.trend === 'down' ? <TrendingDown className="w-6 h-6 text-red-400" /> : <BarChart3 className="w-6 h-6 text-zinc-400" />}
                    </div>
                    <div>
                      <p className="text-white font-black text-lg group-hover:text-emerald-400 transition-colors">{crop.name}</p>
                      <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Rate per {currency.unit}</p>
                    </div>
                  </div>
                  <div className="text-right relative z-10">
                    <p className="text-white font-black text-2xl tracking-tighter">{currency.symbol}{crop.price}</p>
                    <div className={`flex items-center justify-end gap-1 text-[11px] font-black uppercase ${crop.trend === 'up' ? 'text-emerald-500' : crop.trend === 'down' ? 'text-red-500' : 'text-zinc-500'}`}>
                      {crop.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : crop.trend === 'down' ? <ArrowDownRight className="w-3 h-3" /> : null}
                      {crop.change}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strategic Insight */}
          <section className="bg-zinc-950 p-8 rounded-[3rem] border border-zinc-800 relative overflow-hidden group">
             <div className="relative z-10">
               <div className="flex items-center gap-4 mb-4">
                 <div className="bg-emerald-500/20 p-3 rounded-2xl border border-emerald-500/20">
                    <Zap className="w-6 h-6 text-emerald-400" />
                 </div>
                 <h3 className="text-white font-black text-lg uppercase tracking-tighter">Profit Optimizer</h3>
               </div>
               <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                 Localized currency data is synchronized with your GPS sector. AgriVerse analyzes hyper-local supply chain metrics to provide you with high-precision <b>Arbitrage Alerts</b>.
               </p>
               <div className="flex flex-wrap gap-2">
                 <span className="px-4 py-2 rounded-xl bg-zinc-900 text-[9px] font-black text-emerald-500/70 uppercase tracking-widest border border-zinc-800">GPS Grounding: Verified</span>
                 <span className="px-4 py-2 rounded-xl bg-zinc-900 text-[9px] font-black text-blue-500/70 uppercase tracking-widest border border-zinc-800">Currency: {currency.code}</span>
               </div>
             </div>
             <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-emerald-500/5 rounded-full blur-[80px] group-hover:bg-emerald-500/10 transition-all duration-700" />
          </section>
        </div>
      </div>
    </div>
  );
};

const WeatherIntelModal = ({ weather, onAsk, onClose }: { weather: WeatherData, onAsk: () => void, onClose: () => void }) => (
  <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
    <div className="bg-zinc-900 w-full max-w-xl rounded-t-[2.5rem] sm:rounded-[2.5rem] border border-zinc-800 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
      <div className="p-8 border-b border-zinc-800 flex justify-between items-center bg-zinc-900">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
            <Thermometer className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h2 className="text-white font-black text-2xl uppercase tracking-tighter">Weather Intel</h2>
            <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mt-0.5">Precise GPS: {weather.location.split(',')[0]}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-3 hover:bg-zinc-800 rounded-full transition-all active:scale-90"><X className="w-6 h-6 text-zinc-400" /></button>
      </div>
      
      <div className="p-8 overflow-y-auto space-y-8 scrollbar-hide">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <WeatherStat label="Temp" value={weather.temp} unit="°C" icon={Thermometer} color="text-orange-400" />
          <WeatherStat label="Humidity" value={weather.humidity} unit="%" icon={Droplets} color="text-blue-400" />
          <WeatherStat label="Wind" value={weather.windSpeed} unit="km/h" icon={Wind} color="text-zinc-400" />
          <WeatherStat label="Rain" value={weather.rainProbability} unit="%" icon={CloudRain} color="text-cyan-400" />
          <WeatherStat label="Precip" value={weather.precipitation.toFixed(1)} unit="mm" icon={Waves} color="text-blue-500" />
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-3xl flex flex-col items-center justify-center text-center">
            <span className="text-[10px] text-emerald-500 font-black uppercase tracking-widest mb-1">Outlook</span>
            <span className="text-xs font-bold text-white leading-tight">{weather.condition}</span>
          </div>
        </div>

        <section className="bg-zinc-950 p-8 rounded-[3rem] border border-zinc-800 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-emerald-500/20 p-3 rounded-2xl border border-emerald-500/20 shadow-md">
                <Sprout className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-white font-black uppercase tracking-tighter text-lg">Grounded Crop Analysis</h3>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed mb-8">
              AI-driven moisture tracking and thermal stress detection tailored specifically for the <b>{weather.location.split(',')[1]}</b> agricultural climate.
            </p>
            <button 
              onClick={onAsk}
              className="w-full bg-emerald-500 text-black font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all uppercase tracking-tighter shadow-xl shadow-emerald-500/20 active:scale-95"
            >
              <Zap className="w-5 h-5 fill-black" /> Generate Detailed Bio-Forecast
            </button>
          </div>
          <div className="absolute -left-16 -top-16 w-48 h-48 bg-blue-500/5 rounded-full blur-[90px] group-hover:bg-blue-500/10 transition-all duration-1000" />
        </section>
      </div>
    </div>
  </div>
);

const FeatureCard: React.FC<{ feature: any, onClick: () => void }> = ({ feature, onClick }) => (
  <div 
    onClick={onClick}
    className="bg-zinc-900/80 border border-zinc-800 p-6 rounded-[2rem] cursor-pointer hover:border-emerald-500/50 transition-all group active:scale-[0.97] flex flex-col h-full shadow-lg"
  >
    <div className="bg-emerald-500/10 w-14 h-14 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-emerald-500/20 group-hover:scale-105 transition-all shrink-0 shadow-inner">
      {feature.icon}
    </div>
    <h3 className="text-white font-black text-xl mb-2 leading-tight tracking-tight">{feature.title}</h3>
    <p className="text-zinc-400 text-xs leading-snug flex-grow font-medium">{feature.description}</p>
    <div className="mt-4 flex items-center text-emerald-500 text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
      Initialize Module <ChevronRight className="w-3 h-3 ml-1.5" />
    </div>
  </div>
);

const ResultModal = ({ result, onClose }: { result: FeatureResponse, onClose: () => void }) => (
  <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/95 backdrop-blur-xl p-4 animate-in fade-in duration-300">
    <div className="bg-zinc-900 w-full max-w-2xl rounded-t-[3rem] sm:rounded-[3rem] border border-zinc-800 overflow-hidden max-h-[92vh] flex flex-col shadow-2xl">
      <div className="p-8 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 sticky top-0 z-10">
        <div className="flex flex-col gap-2">
          <h2 className="text-emerald-400 font-black text-2xl uppercase tracking-tighter leading-none">{result.title}</h2>
          <div className="flex gap-2">
            <span className={`text-[9px] px-3 py-1 rounded-lg font-black uppercase tracking-widest shadow-md ${
              result.risk_level === 'High' ? 'bg-red-500 text-black' : 
              result.risk_level === 'Medium' ? 'bg-amber-500 text-black' : 'bg-emerald-500 text-black'
            }`}>Threat: {result.risk_level}</span>
            <span className="text-[9px] px-3 py-1 rounded-lg font-black uppercase tracking-widest bg-zinc-800 text-zinc-300 border border-zinc-700">
              Impact: {result.cost_impact}
            </span>
          </div>
        </div>
        <button onClick={onClose} className="p-3 hover:bg-zinc-800 rounded-full transition-all active:scale-90 shadow-lg"><X className="w-6 h-6 text-zinc-400" /></button>
      </div>
      
      <div className="p-8 overflow-y-auto space-y-10 scrollbar-hide">
        {result.market_data && (
           <section className="bg-zinc-950 border border-zinc-800 p-8 rounded-[3rem] border-l-[6px] border-emerald-500 shadow-2xl">
             <div className="flex justify-between items-center mb-6">
                <span className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.4em]">Sector Market Logic</span>
                <span className="bg-emerald-500 text-black text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-md">Grounded Price</span>
             </div>
             <div className="flex items-baseline gap-3 mb-6">
                <span className="text-5xl font-black text-white tracking-tighter">{result.market_data.current_price}</span>
                <span className="text-[10px] text-zinc-500 uppercase font-black tracking-widest">Local Wholesale</span>
             </div>
             <div className="p-5 bg-emerald-500/5 rounded-[2rem] border border-emerald-500/10">
                <p className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.3em] mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 fill-emerald-400" /> Strategic Decision Logic
                </p>
                <p className="text-zinc-200 text-sm font-bold leading-relaxed italic">“{result.market_data.forecast}”</p>
             </div>
           </section>
        )}

        <section>
          <div className="flex items-center gap-3 mb-4">
             <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
             <h4 className="text-zinc-500 text-[11px] font-black uppercase tracking-[0.3em]">Critical Situation Context</h4>
          </div>
          <p className="text-zinc-100 text-xl font-bold leading-snug tracking-tight">{result.farmer_problem}</p>
        </section>

        <section className="bg-emerald-500/10 border border-emerald-500/20 p-8 rounded-[2.5rem] relative overflow-hidden shadow-inner">
          <Zap className="absolute -right-6 -top-6 w-32 h-32 text-emerald-500/5 rotate-12" />
          <h4 className="text-emerald-400 text-[11px] font-black uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
            <Sprout className="w-5 h-5" /> Gemini Neural Processing
          </h4>
          <p className="text-zinc-200 leading-relaxed text-base font-medium relative z-10">{result.gemini_3_analysis}</p>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-6">
             <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
             <h4 className="text-zinc-500 text-[11px] font-black uppercase tracking-[0.3em]">Actionable Tactical Steps</h4>
          </div>
          <div className="space-y-5">
             {result.actionable_advice.split('\n').filter(l => l.trim()).map((line, i) => (
               <div key={i} className="flex gap-6 p-6 bg-zinc-800/40 rounded-[2.2rem] border border-zinc-800/50 hover:bg-zinc-800 hover:border-emerald-500/20 transition-all group active:scale-[0.99] shadow-md">
                 <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0 text-emerald-400 font-black text-sm shadow-inner group-hover:bg-emerald-500 group-hover:text-black transition-colors">
                   {i + 1}
                 </div>
                 <p className="text-zinc-200 text-base leading-relaxed font-bold group-hover:text-white transition-colors" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<b class="text-emerald-400">$1</b>').replace(/^\s*[-•]\s*/, '') }} />
               </div>
             ))}
          </div>
        </section>
      </div>

      <div className="p-8 bg-zinc-900 border-t border-zinc-800">
        <button onClick={onClose} className="w-full bg-emerald-500 text-black font-black py-6 rounded-3xl hover:bg-emerald-400 active:scale-95 transition-all shadow-2xl shadow-emerald-500/20 uppercase tracking-tighter text-lg">
          Acknowledge Intelligence
        </button>
      </div>
    </div>
  </div>
);

const FeatureInputModal = ({ title, placeholder, onConfirm, onClose }: { title: string, placeholder: string, onConfirm: (val: string) => void, onClose: () => void }) => {
  const [val, setVal] = useState("");
  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/90 backdrop-blur-md p-6">
      <div className="bg-zinc-900 w-full max-w-sm rounded-[3rem] border border-zinc-800 p-10 space-y-8 shadow-2xl animate-in zoom-in duration-300">
        <div className="flex justify-between items-center">
          <h3 className="text-white font-black text-2xl uppercase tracking-tighter">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-all active:scale-90"><X className="text-zinc-500 w-6 h-6" /></button>
        </div>
        <textarea 
          autoFocus
          className="w-full bg-zinc-950 border border-zinc-800 rounded-[2rem] p-6 text-white text-base focus:border-emerald-500 outline-none h-48 resize-none font-bold shadow-inner"
          placeholder={placeholder}
          value={val}
          onChange={(e) => setVal(e.target.value)}
        />
        <button 
          disabled={!val.trim()}
          onClick={() => onConfirm(val)}
          className="w-full bg-emerald-500 disabled:opacity-50 text-black font-black py-6 rounded-2xl hover:bg-emerald-400 transition-all uppercase tracking-tighter shadow-2xl shadow-emerald-500/20 active:scale-95 text-lg"
        >
          Initialize Logic
        </button>
      </div>
    </div>
  );
};

const ScannerChoiceModal = ({ onChoice, onClose }: { onChoice: (type: 'camera' | 'upload') => void, onClose: () => void }) => (
  <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md p-6">
    <div className="bg-zinc-900 w-full max-w-sm rounded-[3rem] border border-zinc-800 p-10 space-y-5 shadow-2xl animate-in slide-in-from-bottom duration-400">
      <h3 className="text-white font-black text-3xl text-center uppercase tracking-tighter mb-4">Neural Vision</h3>
      <button 
        onClick={() => onChoice('camera')}
        className="w-full flex items-center gap-6 bg-zinc-800/40 hover:bg-zinc-800 p-7 rounded-[2.5rem] border border-zinc-700/50 transition-all group active:scale-95 shadow-lg"
      >
        <div className="bg-emerald-500 text-black p-5 rounded-2xl group-active:scale-90 transition-transform shadow-xl"><Camera /></div>
        <div className="text-left">
          <p className="text-white font-black text-xl leading-none mb-1">Live Scanner</p>
          <p className="text-zinc-500 text-[10px] uppercase font-black tracking-widest">Active Optic Lens</p>
        </div>
      </button>
      <button 
        onClick={() => onChoice('upload')}
        className="w-full flex items-center gap-6 bg-zinc-800/40 hover:bg-zinc-800 p-7 rounded-[2.5rem] border border-zinc-700/50 transition-all group active:scale-95 shadow-lg"
      >
        <div className="bg-blue-500 text-black p-5 rounded-2xl group-active:scale-90 transition-transform shadow-xl"><ImageIcon /></div>
        <div className="text-left">
          <p className="text-white font-black text-xl leading-none mb-1">Stored Media</p>
          <p className="text-zinc-500 text-[10px] uppercase font-black tracking-widest">Gallery Upload</p>
        </div>
      </button>
      <button onClick={onClose} className="w-full text-zinc-600 font-black py-4 mt-2 uppercase tracking-[0.5em] text-[10px] active:scale-90 transition-transform">Shutdown Vision</button>
    </div>
  </div>
);

const CameraView = ({ onCapture, onClose }: { onCapture: (base64: string) => void, onClose: () => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let stream: MediaStream;
    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error("Camera error:", err);
        alert("Camera logic failed. Check permissions.");
        onClose();
      }
    };
    start();
    return () => stream?.getTracks().forEach(t => t.stop());
  }, []);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0);
      const data = canvas.toDataURL('image/jpeg', 0.8);
      onCapture(data);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black flex flex-col">
      <video ref={videoRef} autoPlay playsInline className="flex-grow object-cover" />
      <canvas ref={canvasRef} className="hidden" />
      <div className="absolute inset-0 flex flex-col justify-between p-10">
        <button onClick={onClose} className="self-end bg-black/60 p-5 rounded-full text-white backdrop-blur-xl border border-white/10 active:scale-75 transition-transform shadow-2xl"><X className="w-8 h-8" /></button>
        <div className="flex flex-col items-center gap-10 mb-10">
          <div className="w-72 h-72 border-2 border-dashed border-emerald-500/60 rounded-[3rem] flex items-center justify-center relative overflow-hidden">
             <div className="w-full h-1.5 bg-emerald-500 absolute top-0 rounded-full animate-scanner-line shadow-[0_0_20px_rgba(16,185,129,0.8)]" />
             <p className="text-white text-[11px] font-black uppercase tracking-[0.4em] bg-black/70 px-8 py-3 rounded-full backdrop-blur-xl border border-white/10 shadow-2xl">Scanning Crop Target...</p>
          </div>
          <button 
            onClick={takePhoto}
            className="w-28 h-28 rounded-full border-[8px] border-white flex items-center justify-center p-2 hover:scale-110 active:scale-75 transition-all shadow-[0_0_60px_rgba(255,255,255,0.4)]"
          >
            <div className="w-full h-full bg-white rounded-full shadow-inner" />
          </button>
        </div>
      </div>
    </div>
  );
};

const EmergencyChat = ({ onClose }: { onClose: () => void }) => {
  const [active, setActive] = useState(false);
  const [messages, setMessages] = useState<string[]>(["Syncing Satellite Link...", "Bio-Crisis Engine Ready. Speak now."]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());
  const sessionPromiseRef = useRef<Promise<any> | null>(null);

  useEffect(() => {
    const initAudio = async () => {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const callbacks = {
        onopen: () => {
          setActive(true);
          const source = inputAudioContextRef.current!.createMediaStreamSource(stream);
          const processor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
          processor.onaudioprocess = (e) => {
            const data = e.inputBuffer.getChannelData(0);
            const pcmBlob = createPcmBlob(data);
            sessionPromiseRef.current?.then((session) => {
               session.sendRealtimeInput({ media: pcmBlob });
            });
          };
          source.connect(processor);
          processor.connect(inputAudioContextRef.current!.destination);
        },
        onmessage: async (msg: any) => {
          const audio = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (audio && audioContextRef.current) {
            const decoded = decode(audio);
            const buffer = await decodeAudioData(decoded, audioContextRef.current, 24000, 1);
            const source = audioContextRef.current.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContextRef.current.destination);
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioContextRef.current.currentTime);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            sourcesRef.current.add(source);
            source.onended = () => sourcesRef.current.delete(source);
          }
        },
        onclose: () => setActive(false)
      };

      sessionPromiseRef.current = connectLiveEmergency(callbacks);
    };

    initAudio();
    return () => {
      sessionPromiseRef.current?.then(s => s.close());
      if (audioContextRef.current) audioContextRef.current.close();
      if (inputAudioContextRef.current) inputAudioContextRef.current.close();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-10 animate-in slide-in-from-bottom duration-500">
      <div className="relative w-72 h-72 mb-20">
        <div className={`absolute inset-0 rounded-full bg-red-600/20 animate-ping duration-[4000ms] ${active ? 'opacity-100' : 'opacity-0'}`} />
        <div className="absolute inset-8 rounded-full bg-red-600 flex items-center justify-center border-[10px] border-white/10 shadow-[0_0_100px_rgba(220,38,38,0.7)] shadow-red-600/50">
          {active ? <Mic className="w-28 h-28 text-white animate-pulse" /> : <MicOff className="w-28 h-28 text-white/50" />}
        </div>
      </div>
      <h2 className="text-6xl font-black text-white mb-4 uppercase tracking-tighter text-center">Bio-Crisis Link</h2>
      <p className="text-red-500 font-black mb-12 text-center animate-pulse uppercase tracking-[0.5em] text-xs">Security Status: Encrypted Specialist Link</p>
      
      <div className="w-full max-w-sm space-y-5 mb-20">
        {messages.map((m, i) => (
          <div key={i} className={`p-6 rounded-[2.5rem] text-base font-bold shadow-2xl ${i % 2 === 0 ? 'bg-zinc-800 text-zinc-300' : 'bg-red-600/10 text-red-400 border border-red-900/50'}`}>
            {m}
          </div>
        ))}
      </div>

      <button 
        onClick={onClose}
        className="bg-zinc-800 text-white px-24 py-7 rounded-full font-black hover:bg-zinc-700 transition-all border border-zinc-700 shadow-2xl active:scale-90 uppercase tracking-tighter text-xl"
      >
        Cut Life Link
      </button>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isSyncingLocation, setIsSyncingLocation] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FeatureResponse | null>(null);
  const [isEmergency, setIsEmergency] = useState(false);
  const [scannerType, setScannerType] = useState<'camera' | 'upload' | 'choice' | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [showWeatherIntel, setShowWeatherIntel] = useState(false);
  const [showMarketLogic, setShowMarketLogic] = useState(false);
  const [featurePrompt, setFeaturePrompt] = useState<{feature: ToolkitFeature, title: string, placeholder: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Initial automatic location and weather sync
    refreshWeather();
  }, []);

  const refreshWeather = async () => {
    setIsSyncingLocation(true);
    try {
      const data = await getFarmingWeather();
      setWeather(data);
    } catch (e) {
      console.error("Manual refresh failed:", e);
    } finally {
      setIsSyncingLocation(false);
    }
  };

  const handleFeatureClick = (feature: ToolkitFeature) => {
    if (feature === ToolkitFeature.PEST_DISEASE) {
      setScannerType('choice');
      return;
    }
    if (feature === ToolkitFeature.EMERGENCY) {
      setIsEmergency(true);
      return;
    }
    if (feature === ToolkitFeature.WEATHER) {
      setShowWeatherIntel(true);
      return;
    }
    if (feature === ToolkitFeature.MARKET) {
      setShowMarketLogic(true);
      return;
    }
    
    const config: any = {
      [ToolkitFeature.CROP_SELECTION]: { title: "Bio-Selection", placeholder: "Input soil type and desired yield targets for neural seed matching..." },
      [ToolkitFeature.DROUGHT]: { title: "Drought Shield", placeholder: "Analyze moisture retention protocols for low-water growth cycles..." },
      [ToolkitFeature.FLOOD]: { title: "Storm Defense", placeholder: "Calculate topography drainage and flood routing strategies for intense precipitation..." },
      [ToolkitFeature.FERTILIZER]: { title: "Nutrient Flow", placeholder: "Calculate precise multi-phase chemical and organic nutrient dosages..." },
    };

    if (config[feature]) {
      setFeaturePrompt({ feature, ...config[feature] });
    }
  };

  const processAnalysis = async (feature: string, input: string, image?: string) => {
    if (!weather) return;
    setLoading(true);
    setFeaturePrompt(null);
    setShowWeatherIntel(false);
    setShowMarketLogic(false);
    try {
      const res = await analyzeFarmingTask(feature, input, weather, image);
      setResult(res);
    } catch (e) {
      alert("Neural Analysis Error. Grounding signals lost.");
    } finally {
      setLoading(false);
    }
  };

  const handleScannerChoice = (choice: 'camera' | 'upload') => {
    setScannerType(null);
    if (choice === 'camera') {
      setIsScanning(true);
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && weather) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        processAnalysis(ToolkitFeature.PEST_DISEASE, "Pathobiological analysis of crop specimen from digital image data.", base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const features = [
    { id: ToolkitFeature.PEST_DISEASE, title: 'Bio-Pathogen', description: 'Real-time neural scan for complex crop diseases', icon: <Leaf className="w-7 h-7 text-emerald-400" /> },
    { id: ToolkitFeature.WEATHER, title: 'Weather Intel', description: 'Grounded climate vulnerability and bio-stress reports', icon: <Thermometer className="w-7 h-7 text-blue-400" /> },
    { id: ToolkitFeature.CROP_SELECTION, title: 'Seed Logic', description: 'Location-grounded genetic variety optimization', icon: <Sprout className="w-7 h-7 text-amber-500" /> },
    { id: ToolkitFeature.MARKET, title: 'Market Logic', description: 'Localized arbitrage tracking and sell-vs-hold ratings', icon: <TrendingUp className="w-7 h-7 text-green-400" /> },
    { id: ToolkitFeature.DROUGHT, title: 'Drought Guard', description: 'Advanced moisture retention and tactical irrigation plans', icon: <Droplets className="w-7 h-7 text-cyan-400" /> },
    { id: ToolkitFeature.FLOOD, title: 'Flood Control', description: 'Topographical storm damage and flood mitigation logic', icon: <CloudRain className="w-7 h-7 text-blue-500" /> },
  ];

  return (
    <div className="min-h-screen bg-agri-dark text-zinc-100 flex flex-col font-sans max-w-md mx-auto relative overflow-x-hidden border-x border-zinc-900 shadow-[0_0_150px_rgba(0,0,0,1)]">
      
      {/* Location Sync Overlay */}
      {isSyncingLocation && !weather && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/95 backdrop-blur-2xl">
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-8">
              <Navigation className="w-10 h-10 text-emerald-500 absolute inset-0 m-auto animate-pulse" />
              <div className="absolute inset-0 border-2 border-emerald-500/20 rounded-full animate-ping" />
            </div>
            <h2 className="text-white font-black uppercase tracking-[0.3em] text-sm mb-2">Syncing Sector Signals</h2>
            <p className="text-zinc-600 text-[10px] font-bold uppercase tracking-widest animate-pulse">Establishing GPS Grounding...</p>
          </div>
        </div>
      )}

      {/* Dynamic Header */}
      <header className="px-10 py-10 flex justify-between items-center bg-agri-dark/95 backdrop-blur-3xl sticky top-0 z-50 border-b border-zinc-900/50">
        <div className="flex items-center gap-5">
          <div className="bg-emerald-500/10 p-4 rounded-[1.2rem] border border-emerald-500/20 shadow-2xl relative overflow-hidden group">
            <MapPin className="w-6 h-6 text-emerald-400 relative z-10 group-hover:scale-110 transition-transform" />
            <div className="absolute inset-0 bg-emerald-500/5 group-hover:bg-emerald-500/10 transition-all" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-black text-zinc-500 tracking-[0.4em] mb-1.5 flex items-center gap-2">
              Sector Location <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
            </p>
            <h1 className="text-base font-black text-zinc-100 truncate w-40 tracking-tighter uppercase">
              {weather ? weather.location : 'Detecting...'}
            </h1>
          </div>
        </div>
        <div 
          onClick={refreshWeather}
          className="bg-zinc-900/80 p-4 rounded-full border border-zinc-800 cursor-pointer active:scale-75 transition-all hover:bg-zinc-800 group shadow-xl"
        >
           <RefreshCw className={`w-6 h-6 text-zinc-400 group-hover:text-emerald-400 transition-all duration-700 ${isSyncingLocation ? 'animate-spin' : ''}`} />
        </div>
      </header>

      {/* Real-time Weather Strip */}
      <div 
        onClick={() => setShowWeatherIntel(true)}
        className="bg-zinc-900/30 py-7 px-10 flex justify-between items-center group cursor-pointer border-b border-zinc-900 transition-all hover:bg-zinc-900/60"
      >
        <div className="flex items-center gap-8">
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1.5">Sector Temp</span>
            <span className="text-3xl font-black text-white tracking-tighter">{weather?.temp}°<span className="text-base text-zinc-600 ml-1 font-black">C</span></span>
          </div>
          <div className="w-px h-12 bg-zinc-800/50" />
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1.5">Moisture</span>
            <span className="text-3xl font-black text-blue-400 tracking-tighter">{weather?.rainProbability}<span className="text-base text-blue-600/50 ml-1 font-black">%</span></span>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="text-right">
             <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest mb-1">Status Sync</p>
             <p className="text-[12px] text-emerald-500 font-black uppercase tracking-tighter">~{weather ? Math.floor((Date.now() - weather.timestamp) / 60000) : 0}m Ago</p>
           </div>
           <ChevronRight className="w-6 h-6 text-zinc-800 group-hover:text-emerald-500 group-hover:translate-x-1.5 transition-all duration-500" />
        </div>
      </div>

      {/* Hero Interactive Banner */}
      <div className="px-6 py-6">
        <div className="relative overflow-hidden rounded-[3.5rem] aspect-[4/5] group shadow-2xl shadow-emerald-950/20 border border-zinc-800/50">
          <img src="https://images.unsplash.com/photo-1592982537447-7440770cbfc9?q=80&w=800&auto=format&fit=crop" alt="Farm" className="absolute inset-0 w-full h-full object-cover brightness-[0.4] contrast-[1.1] group-hover:scale-110 transition-transform duration-[6000ms]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
          
          <div className="absolute top-12 left-12 right-12">
            <div className="bg-emerald-500 text-black px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.4em] mb-8 inline-block shadow-2xl border border-emerald-400/30">Optic Lens Active</div>
            <h2 className="text-7xl font-black leading-[0.8] mb-6 tracking-tighter text-white">Vision<br /><span className="text-emerald-400">Scan V3</span></h2>
            <p className="text-zinc-400 text-sm font-black uppercase tracking-[0.4em] ml-1">Multimodal Bio-Logic</p>
          </div>

          <div className="absolute bottom-12 left-12 right-12 space-y-5">
            <button 
              onClick={() => handleFeatureClick(ToolkitFeature.PEST_DISEASE)}
              className="w-full bg-white text-black font-black py-7 rounded-[2rem] flex items-center justify-center gap-5 hover:bg-emerald-400 active:scale-95 transition-all shadow-2xl text-xl uppercase tracking-tighter"
            >
              <Camera className="w-8 h-8" /> INITIALIZE SCAN
            </button>
            <div className="grid grid-cols-2 gap-5">
              <button 
                onClick={() => handleFeatureClick(ToolkitFeature.EMERGENCY)}
                className="bg-zinc-900/70 backdrop-blur-2xl border border-white/10 text-white font-black py-6 rounded-[1.8rem] flex items-center justify-center gap-3 hover:bg-red-600/20 hover:border-red-600/30 transition-all text-[11px] uppercase tracking-widest shadow-2xl group"
              >
                <Mic className="w-5 h-5 text-red-500 group-hover:animate-pulse" /> Bio-Link
              </button>
              <div className="bg-zinc-900/70 backdrop-blur-2xl border border-white/10 text-white font-black py-6 rounded-[1.8rem] flex items-center justify-center gap-3 text-[11px] uppercase tracking-widest shadow-2xl">
                <Clock className="w-5 h-5 text-emerald-500" /> Auto Sync
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toolkit Matrix */}
      <div className="px-6 pb-48">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-5xl font-black tracking-tighter text-white">Toolkit</h2>
            <p className="text-[12px] font-black text-emerald-500 uppercase tracking-[0.4em] mt-3">Grounded Intelligence Enabled</p>
          </div>
          <span className="text-[10px] font-black text-zinc-600 bg-zinc-900 border border-zinc-800 px-5 py-2 rounded-full uppercase tracking-widest shadow-xl">v3.3.4 Build</span>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {features.map((f) => (
            <FeatureCard 
              key={f.id} 
              feature={f} 
              onClick={() => handleFeatureClick(f.id)} 
            />
          ))}
          
          <div 
            onClick={() => handleFeatureClick(ToolkitFeature.FERTILIZER)}
            className="col-span-2 bg-zinc-900/80 border border-zinc-800 p-10 rounded-[3.5rem] flex items-center gap-8 cursor-pointer hover:border-emerald-500/50 transition-all group active:scale-95 shadow-2xl"
          >
            <div className="bg-green-500/10 w-20 h-20 rounded-[2rem] flex items-center justify-center shrink-0 border border-green-500/20 group-hover:scale-110 group-hover:bg-green-500 group-hover:text-black transition-all duration-500 shadow-inner">
               <Sprout className="w-12 h-12 text-green-400 group-hover:text-black transition-colors" />
            </div>
            <div className="flex-grow">
              <h3 className="text-white font-black text-3xl leading-none mb-3">Nutrient Flow</h3>
              <p className="text-zinc-500 text-sm leading-snug font-bold">Phase-calibrated dosage engine for hyper-yield cycles</p>
            </div>
            <ChevronRight className="w-8 h-8 text-zinc-800 group-hover:text-emerald-500 group-hover:translate-x-2 transition-all" />
          </div>
        </div>

        {/* Emergency Panic Button */}
        <button 
          onClick={() => handleFeatureClick(ToolkitFeature.EMERGENCY)}
          className="w-full mt-12 bg-red-600/5 border border-red-600/20 py-10 rounded-[3.5rem] flex flex-col items-center justify-center gap-4 text-red-500 font-black uppercase tracking-[0.5em] hover:bg-red-600/10 active:scale-95 transition-all shadow-2xl group overflow-hidden relative"
        >
          <div className="absolute inset-0 bg-red-600/5 opacity-0 group-hover:opacity-100 animate-pulse transition-opacity" />
          <div className="flex items-center gap-5 relative z-10">
            <AlertTriangle className="w-10 h-10 group-hover:scale-110 transition-transform" />
            <span className="text-2xl">EMERGENCY OPS</span>
          </div>
          <span className="text-[11px] text-red-400/40 font-black uppercase tracking-widest relative z-10">Neural Crisis Specialist Link</span>
        </button>
      </div>

      {/* Footer System Status */}
      <footer className="px-12 py-20 text-center bg-zinc-950 border-t border-zinc-900">
        <div className="flex items-center justify-center gap-5 mb-8">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.7)]" />
          <span className="text-[12px] font-black text-zinc-600 uppercase tracking-[0.6em]">System: Grounded & Secure</span>
        </div>
        <p className="text-zinc-700 text-[11px] font-black uppercase tracking-[0.4em] leading-relaxed">
          AgriVerse Global Infrastructure • 2025<br />
          Gemini 3.5 Flash Multimodal Matrix
        </p>
        <div className="mt-10 opacity-30 group">
           <Globe className="w-10 h-10 mx-auto text-zinc-600 group-hover:text-emerald-500 transition-colors animate-spin-slow" />
        </div>
      </footer>

      {/* Modals & Interfaces */}
      
      {/* Hidden File Input */}
      <input 
        type="file" 
        accept="image/*" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />

      {loading && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 backdrop-blur-3xl animate-in fade-in duration-500">
           <div className="text-center">
             <div className="relative w-40 h-40 mx-auto mb-12">
               <div className="absolute inset-0 border-[8px] border-emerald-500/10 rounded-full" />
               <div className="absolute inset-0 border-t-[8px] border-emerald-500 rounded-full animate-spin shadow-[0_0_20px_rgba(16,185,129,0.3)]" />
               <Zap className="absolute inset-0 m-auto w-16 h-16 text-emerald-400 animate-pulse" />
             </div>
             <h4 className="text-white font-black uppercase tracking-[0.5em] text-2xl mb-3">Neural Link active</h4>
             <p className="text-zinc-600 text-[11px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-3">
               <Globe className="w-4 h-4 animate-spin-slow" /> Grounding Signal Processing
             </p>
           </div>
        </div>
      )}

      {/* Weather Intel Detail Modal */}
      {showWeatherIntel && weather && (
        <WeatherIntelModal 
          weather={weather} 
          onClose={() => setShowWeatherIntel(false)} 
          onAsk={() => processAnalysis(ToolkitFeature.WEATHER, "Execute detailed grounded weather bio-forecast analysis.")}
        />
      )}

      {/* Market Logic Modal */}
      {showMarketLogic && weather && (
        <MarketLogicModal 
          weather={weather}
          onClose={() => setShowMarketLogic(false)}
          onSearch={(val) => processAnalysis(ToolkitFeature.MARKET, `Execute real-time market grounding and strategic sell rating for: ${val}`)}
        />
      )}

      {/* Result Modal */}
      {result && <ResultModal result={result} onClose={() => setResult(null)} />}
      
      {/* Choice Modal for Scanner */}
      {scannerType === 'choice' && (
        <ScannerChoiceModal 
          onChoice={handleScannerChoice} 
          onClose={() => setScannerType(null)} 
        />
      )}

      {/* Direct Camera Interface */}
      {isScanning && (
        <CameraView 
          onCapture={(base64) => {
            setIsScanning(false);
            processAnalysis(ToolkitFeature.PEST_DISEASE, "Grounded bio-pathogenic vision analysis.", base64);
          }} 
          onClose={() => setIsScanning(false)} 
        />
      )}

      {/* Text Input Modal */}
      {featurePrompt && (
        <FeatureInputModal 
          title={featurePrompt.title}
          placeholder={featurePrompt.placeholder}
          onConfirm={(val) => processAnalysis(featurePrompt.feature, val)}
          onClose={() => setFeaturePrompt(null)}
        />
      )}
      
      {/* Emergency Mode Overlay */}
      {isEmergency && <EmergencyChat onClose={() => setIsEmergency(false)} />}

      <style>{`
        @keyframes scanner-line {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .animate-scanner-line {
          animation: scanner-line 3s linear infinite;
        }
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        ::placeholder {
          color: #27272a;
          text-transform: uppercase;
          font-weight: 900;
          letter-spacing: 0.2em;
          font-size: 0.65rem;
        }
      `}</style>
    </div>
  );
}
