import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Search, Image as ImageIcon, Cpu, Loader2, ArrowRight, CheckCircle2, 
  Download, CloudLightning, Save, ShieldCheck, SearchCode, LogIn, ExternalLink, RefreshCw,
  AlertTriangle
} from 'lucide-react';
import { UserSession } from '../types';
import { 
  auth, googleProvider, signInWithPopup, db, collection, addDoc, getDocs, query, where, signOut 
} from '../lib/firebase';

interface AIHubProps {
  userSession: UserSession | null;
  onLogin: (session: UserSession) => void;
  onLogout: () => void;
}

interface ImageLog {
  id?: string;
  prompt: string;
  imageUrl: string;
  createdAt: string;
}

// Helper to intelligently analyze and render friendly error guides for Gemini rates or other outages
function parseGeminiError(errorStr: string) {
  if (!errorStr) return null;
  let cleaned = errorStr;
  if (cleaned.startsWith("Error: ")) {
    cleaned = cleaned.substring(7);
  }
  
  let isQuota = false;
  let message = errorStr;
  let status = "";
  let code = null;
  
  try {
    const parsed = JSON.parse(cleaned);
    const errObj = parsed.error || parsed;
    message = errObj.message || "An unknown error was encountered by the Gemini AI API.";
    status = errObj.status || "";
    code = errObj.code || null;
    isQuota = status === "RESOURCE_EXHAUSTED" || code === 429 || message.toLowerCase().includes("quota") || message.toLowerCase().includes("limit") || message.toLowerCase().includes("exhausted");
  } catch (e) {
    isQuota = errorStr.toLowerCase().includes("resource_exhausted") || errorStr.toLowerCase().includes("429") || errorStr.toLowerCase().includes("quota") || errorStr.toLowerCase().includes("limit");
    message = errorStr;
  }
  
  return {
    isQuota,
    title: isQuota ? "Gemini API Quota Exceeded (Rate Limit)" : "AI Processing Exception",
    message: message,
    code,
    status
  };
}

export default function AIHub({ userSession, onLogin, onLogout }: AIHubProps) {
  // Navigation tabs inside AI Hub: 'grounding' | 'intelligence' | 'images'
  const [innerTab, setInnerTab] = useState<'grounding' | 'intelligence' | 'images'>('grounding');

  // Firebase auth state tracking
  const [googleAuthLoading, setGoogleAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Firestore persistent image gallery state
  const [savedImages, setSavedImages] = useState<ImageLog[]>([]);
  const [loadingImages, setLoadingImages] = useState(false);

  // 1. Search Grounding states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResponse, setSearchResponse] = useState('');
  const [searchSources, setSearchSources] = useState<{ title: string; uri: string }[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  // 2. Intelligence states
  const [symptomInput, setSymptomInput] = useState('');
  const [intelligenceComplexity, setIntelligenceComplexity] = useState<'fast' | 'general' | 'complex'>('general');
  const [intelligenceResponse, setIntelligenceResponse] = useState('');
  const [intelligenceLoading, setIntelligenceLoading] = useState(false);

  // 3. Image Generation states
  const [imagePrompt, setImagePrompt] = useState('An anatomical high-resolution 3D diagram of a healthy human heart with clean labels showing ventricles, minimalist style, medical vector on clean slate background');
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [imageAspectRatio, setImageAspectRatio] = useState<'1:1' | '16:9' | '3:4'>('1:1');
  const [generatedImageUrl, setGeneratedImageUrl] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [imgUsedModel, setImgUsedModel] = useState('');
  const [imageError, setImageError] = useState('');

  // Handle Google Login via Firebase Client SDK
  const handleGoogleLogin = async () => {
    setGoogleAuthLoading(true);
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      onLogin({
        role: 'Patient',
        userId: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'Patient User',
        email: user.email || ''
      });
    } catch (err: any) {
      console.error('Google Sign-In failed:', err);
      if (err?.code === 'auth/popup-closed-by-user') {
        setAuthError('The Google Sign-In secure authentication popup was closed before logging in. Please try again when ready.');
      } else {
        setAuthError(`Authentication failed: ${err?.message || 'Check firestore config and network connection.'}`);
      }
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      onLogout();
    } catch (err: any) {
      console.error('Sign-out error:', err);
    }
  };

  // Fetch saved images from firestore when user is authenticated
  const fetchSavedImages = async () => {
    if (!userSession) return;
    setLoadingImages(true);
    try {
      const q = query(
        collection(db, 'generated_images'), 
        where('userId', '==', userSession.userId)
      );
      const querySnapshot = await getDocs(q);
      const docsData: ImageLog[] = [];
      querySnapshot.forEach((doc) => {
        docsData.push({ id: doc.id, ...doc.data() } as ImageLog);
      });
      // Sort in memory by date (descending)
      docsData.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setSavedImages(docsData);
    } catch (error) {
      console.error('Failed to load real images from Firestore:', error);
    } finally {
      setLoadingImages(false);
    }
  };

  useEffect(() => {
    if (userSession) {
      fetchSavedImages();
    }
  }, [userSession]);

  // Search Grounding function (express API)
  const executeSearchGrounding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchLoading(true);
    setSearchResponse('');
    setSearchSources([]);
    try {
      const res = await fetch('/api/gemini/search-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: searchQuery })
      });
      const data = await res.json();
      if (res.ok) {
        setSearchResponse(data.text);
        setSearchSources(data.sources || []);
      } else {
        setSearchResponse(`Error: ${data.error || 'Request failed'}`);
      }
    } catch (err: any) {
      setSearchResponse(`API connection failed: ${err.message || 'Check if dev server is up'}`);
    } finally {
      setSearchLoading(false);
    }
  };

  // Content analysis & suggestions function (express API)
  const executeIntelligence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptomInput.trim()) return;
    setIntelligenceLoading(true);
    setIntelligenceResponse('');
    try {
      const res = await fetch('/api/gemini/intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: symptomInput, 
          complexity: intelligenceComplexity
        })
      });
      const data = await res.json();
      if (res.ok) {
        setIntelligenceResponse(data.text);
      } else {
        setIntelligenceResponse(`Error: ${data.error || 'Server error'}`);
      }
    } catch (err: any) {
      setIntelligenceResponse(`Failed to contact server: ${err.message}`);
    } finally {
      setIntelligenceLoading(false);
    }
  };

  // Image generation function (express API)
  const generateImg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim()) return;
    setImageLoading(true);
    setGeneratedImageUrl('');
    setImgUsedModel('');
    setImageError('');
    try {
      const res = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: imagePrompt,
          size: imageSize,
          aspectRatio: imageAspectRatio
        })
      });
      const data = await res.json();
      if (res.ok) {
        setGeneratedImageUrl(data.imageUrl);
        setImgUsedModel(data.model || 'gemini-3-pro-image-preview');
      } else {
        setImageError(`Error: ${data.error || 'Model response timeout'}`);
      }
    } catch (err: any) {
      setImageError(`Image API connection failed: ${err.message || 'Check if server is responding'}`);
    } finally {
      setImageLoading(false);
    }
  };

  // Save generated image to Firestore
  const saveImageToFirestore = async () => {
    if (!userSession) {
      alert('Please sign in or use Google Login to persist your diagrams to Firestore.');
      return;
    }
    if (!generatedImageUrl) return;
    try {
      await addDoc(collection(db, 'generated_images'), {
        userId: userSession.userId,
        prompt: imagePrompt,
        imageUrl: generatedImageUrl,
        createdAt: new Date().toISOString()
      });
      alert('Generated diagram successfully saved in your permanent patient/clinician Firestore records!');
      fetchSavedImages();
    } catch (err: any) {
      console.error(err);
      alert(`Firestore write failure: ${err.message}`);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn" id="acrocare-ai-hub">
      {/* 1. Header Hero section */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 p-12 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/15 backdrop-blur-md rounded-xl text-xs font-bold text-teal-300">
            <Sparkles className="w-4 h-4 animate-spin text-teal-300" />
            <span>ACROCARE DYNAMIC INTEL NETWORK</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-black tracking-tight leading-none bg-gradient-to-r from-white via-indigo-100 to-teal-200 bg-clip-text text-transparent">
            Medical Grounding & Generative Intel
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            Empower your healthcare discovery with live search-grounded answers, clinical triage models of varying logical scales, and ultra-high resolution diagnostic medical image generators.
          </p>
        </div>
      </div>

      {/* 2. Firebase Connection Status Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${userSession?.email ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">
                {userSession ? `Registered Session: ${userSession.name}` : 'Anonymous Discovery Session'}
              </span>
              {userSession ? (
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" title="Cloud Database Synchronized" />
              ) : (
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" title="Local Persistence Mode Only" />
              )}
            </div>
            <p className="text-xs text-slate-500 font-mono">
              {userSession 
                ? `Firestore Hub Connection Active (Project: data-enigma-mlrqd)`
                : 'Sign in utilizing Google Auth to securely enable Firestore persistence.'
              }
            </p>
          </div>
        </div>

        <div>
          {userSession ? (
            <button
               onClick={handleSignOut}
              className="px-4 py-2 text-xs font-bold border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
            >
              Sign Out Securely
            </button>
          ) : (
            <button
              onClick={handleGoogleLogin}
              disabled={googleAuthLoading}
              className="px-4.5 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-semibold rounded-xl tracking-wide shadow-md transition-all inline-flex items-center gap-2 hover:shadow-lg focus:outline-none cursor-pointer"
            >
              {googleAuthLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <LogIn className="w-4 h-4 text-slate-300" />
              )}
              <span>Google Sign-In Account</span>
            </button>
          )}
        </div>
      </div>

      {/* Google Auth Error Notice */}
      {authError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 text-xs font-semibold flex items-center gap-3 text-left animate-fadeIn shadow-xs">
          <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
          <div className="flex-1 space-y-0.5">
            <p className="font-bold text-amber-950">Authentication Attention Required</p>
            <p className="text-amber-850 font-medium font-sans">{authError}</p>
          </div>
          <button 
            onClick={() => setAuthError('')} 
            className="p-1.5 hover:bg-amber-100 rounded-lg text-amber-600 transition-all font-bold cursor-pointer text-sm shrink-0"
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* 3. Sub-segment Navigation */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setInnerTab('grounding')}
          className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2 ${
            innerTab === 'grounding' 
              ? 'border-indigo-600 text-indigo-900' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <SearchCode className="w-4 h-4 shrink-0" />
          <span>Search Grounding (3.5-flash)</span>
        </button>
        <button
          onClick={() => setInnerTab('intelligence')}
          className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2 ${
            innerTab === 'intelligence' 
              ? 'border-indigo-600 text-indigo-900' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Cpu className="w-4 h-4 shrink-0" />
          <span>Gemini Intelligence</span>
        </button>
        <button
          onClick={() => setInnerTab('images')}
          className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all cursor-pointer flex items-center justify-center gap-2 ${
            innerTab === 'images' 
              ? 'border-indigo-600 text-indigo-900' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span>Acro Image Studio</span>
        </button>
      </div>

      {/* 4. Tab contents render */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs">
        
        {/* TAB 1: Search Grounding info search */}
        {innerTab === 'grounding' && (
          <div className="space-y-6">
            <div className="space-y-1 text-left">
              <h2 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                <Search className="w-5 h-5 text-indigo-500" />
                <span>Real-Time Google Search Grounding Consult</span>
              </h2>
              <p className="text-xs text-slate-500">
                Queries are augmented using Google Search to ensure up-to-date regional medical answers, health advisory changes, or clinic validation details.
              </p>
            </div>

            <form onSubmit={executeSearchGrounding} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ask e.g. What are the hot-season health guidelines from CDC in June 2026?"
                className="flex-1 px-4 py-3 border border-slate-200 bg-slate-50 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all font-sans font-semibold text-slate-900"
              />
              <button
                type="submit"
                disabled={searchLoading}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-md hover:shadow-lg flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {searchLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                <span>Search Live</span>
              </button>
            </form>

            {searchResponse && (
              searchResponse.startsWith('Error:') ? (
                (() => {
                  const errInfo = parseGeminiError(searchResponse);
                  return (
                    <div className="border border-rose-200 bg-rose-50/50 rounded-2xl p-6 text-left space-y-3">
                      <div className="flex items-center gap-2.5 text-rose-800">
                        <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce animate-duration-1000 shrink-0" />
                        <h3 className="font-extrabold text-sm uppercase tracking-wider">
                          {errInfo?.title || 'Execution Interrupted'}
                        </h3>
                      </div>
                      <p className="text-xs text-rose-700 leading-relaxed font-semibold">
                        {errInfo?.message || 'We could not communicate with the medical AI module at this moment.'}
                      </p>
                      {errInfo?.isQuota && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1.5 mt-2">
                          <p className="text-[11px] text-amber-800 font-bold">
                            💡 Resolution Guidance for Rate Quota Limits:
                          </p>
                          <ul className="text-[10px] text-amber-700 list-disc pl-4 space-y-1 font-mono font-bold leading-normal">
                            <li>The current Gemini API key quota limits have been exhausted.</li>
                            <li>Please wait 60 seconds for the temporary rate-limit bucket to refill, then try again.</li>
                            <li>You can configure your custom Gemini API key anytime in the platform Settings.</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-4 text-left border border-indigo-100 bg-indigo-50/20 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-indigo-950 uppercase tracking-wide">
                    Grounded Intelligent Diagnostic Response
                  </h3>
                  <div 
                    className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap font-sans font-medium"
                  >
                    {searchResponse}
                  </div>

                  {searchSources.length > 0 && (
                    <div className="pt-4 border-t border-indigo-100/50 space-y-2">
                      <h4 className="text-xs font-bold text-indigo-900">Referenced Search Sources:</h4>
                      <div className="flex flex-wrap gap-2">
                        {searchSources.map((src, index) => (
                          <a
                            key={index}
                            href={src.uri}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-400 text-slate-700 font-mono text-[11px] rounded-lg inline-flex items-center gap-1 shadow-xs transition-all hover:text-indigo-600"
                          >
                            <span>{src.title}</span>
                            <ExternalLink className="w-3 h-3 text-slate-400" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}

        {/* TAB 2: Multi-Scale intelligence analysis */}
        {innerTab === 'intelligence' && (
          <div className="space-y-6">
            <div className="space-y-1 text-left">
              <h2 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-indigo-500" />
                <span>Multi-Scale Clinical Intelligence Triage</span>
              </h2>
              <p className="text-xs text-slate-500">
                Review case symptoms, diagnostic logs, or prescription lists utilizing selected logical complexity bounds.
              </p>
            </div>

            <form onSubmit={executeIntelligence} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest pl-1 mb-2">
                  Select Logical Complexity Depth
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setIntelligenceComplexity('fast')}
                    className={`p-3 border rounded-xl text-left cursor-pointer transition-all ${
                      intelligenceComplexity === 'fast'
                        ? 'border-teal-500 bg-teal-50/50 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">Fast Check</p>
                    <span className="text-[10px] text-slate-500 block font-mono">gemini-3.1-flash-lite</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIntelligenceComplexity('general')}
                    className={`p-3 border rounded-xl text-left cursor-pointer transition-all ${
                      intelligenceComplexity === 'general'
                        ? 'border-indigo-500 bg-indigo-50/30'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">Standard Guide</p>
                    <span className="text-[10px] text-slate-500 block font-mono">gemini-2.5-flash</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIntelligenceComplexity('complex')}
                    className={`p-3 border rounded-xl text-left cursor-pointer transition-all ${
                      intelligenceComplexity === 'complex'
                        ? 'border-purple-500 bg-purple-50/30 ring-2 ring-purple-500/20'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-900">Detailed Expert Logic</p>
                    <span className="text-[10px] text-slate-500 block font-mono">gemini-3.1-pro-preview</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1 text-left">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
                  Symptoms description or case notes
                </label>
                <textarea
                  rows={4}
                  value={symptomInput}
                  onChange={(e) => setSymptomInput(e.target.value)}
                  placeholder="Paste clinical document summary or list symptoms (e.g. constant fatigue, palpitations after coffee, blood pressure log 140/90, please evaluate risk layers and suggest specialists)"
                  className="w-full px-4 py-3 border border-slate-200 bg-slate-50 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-all font-sans font-medium text-slate-950"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={intelligenceLoading}
                  className="px-6 py-3 bg-slate-900 hover:bg-black text-white text-xs font-bold tracking-wide uppercase rounded-xl shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {intelligenceLoading ? (
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                  ) : (
                    <CloudLightning className="w-4 h-4 text-emerald-400" />
                  )}
                  <span>Run Intel Analysis</span>
                </button>
              </div>
            </form>

            {intelligenceResponse && (
              intelligenceResponse.startsWith('Error:') ? (
                (() => {
                  const errInfo = parseGeminiError(intelligenceResponse);
                  return (
                    <div className="border border-rose-200 bg-rose-50/50 rounded-2xl p-6 text-left space-y-3 animate-fadeIn">
                      <div className="flex items-center gap-2.5 text-rose-800">
                        <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce animate-duration-1000 shrink-0" />
                        <h3 className="font-extrabold text-sm uppercase tracking-wider">
                          {errInfo?.title || 'Execution Interrupted'}
                        </h3>
                      </div>
                      <p className="text-xs text-rose-700 leading-relaxed font-semibold">
                        {errInfo?.message || 'We could not communicate with the clinical intelligence module at this moment.'}
                      </p>
                      {errInfo?.isQuota && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1.5 mt-2">
                          <p className="text-[11px] text-amber-800 font-bold">
                            💡 Resolution Guidance for Rate Quota Limits:
                          </p>
                          <ul className="text-[10px] text-amber-700 list-disc pl-4 space-y-1 font-mono font-bold leading-normal">
                            <li>The current Gemini API key quota limits have been exhausted.</li>
                            <li>Please wait 60 seconds for the temporary rate-limit bucket to refill, then try again.</li>
                            <li>You can configure your custom Gemini API key anytime in the platform Settings.</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="space-y-4 text-left bg-slate-50 border border-slate-200 rounded-2xl p-6 animate-fadeIn">
                  <div className="flex items-center gap-2 border-b border-slate-200/50 pb-3">
                    <div className="p-1.5 bg-slate-900 text-teal-400 rounded-lg">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-900 uppercase tracking-widest font-mono">
                        Analytical Advice & Roster Cross-References
                      </h3>
                      <p className="text-[10px] text-slate-400">Processed securely via {intelligenceComplexity === 'complex' ? 'gemini-3.1-pro-preview' : intelligenceComplexity === 'fast' ? 'gemini-3.1-flash-lite' : 'gemini-2.5-flash'}</p>
                    </div>
                  </div>
                  <div className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap font-sans font-medium">
                    {intelligenceResponse}
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* TAB 3: AI Image Generation studio */}
        {innerTab === 'images' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
              
              {/* Image Config Form */}
              <div className="lg:col-span-5 space-y-6">
                <div className="space-y-1">
                  <h2 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-indigo-500" />
                    <span>Acrocare Diagnosis Video/Diagram Maker</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Design custom medical diagram vector layouts, skeletal structures, human health maps, or practitioner clinic avatars. Uses premium model <span className="font-semibold text-slate-900">gemini-3-pro-image-preview</span>.
                  </p>
                </div>

                <form onSubmit={generateImg} className="space-y-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
                      Visual Blueprint Instruction Prompt
                    </label>
                    <textarea
                      rows={3}
                      value={imagePrompt}
                      onChange={(e) => setImagePrompt(e.target.value)}
                      placeholder="Prompt description..."
                      className="w-full px-3.5 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Size Selector */}
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider pl-1 mb-2">
                        Resolution Size Quality
                      </label>
                      <select
                        value={imageSize}
                        onChange={(e) => setImageSize(e.target.value as '1K' | '2K' | '4K')}
                        className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                      >
                        <option value="1K">1K Standard Quality (1024x1024)</option>
                        <option value="2K">2K High Resolution (2048x2048)</option>
                        <option value="4K">4K Extreme Blueprint (4096x4096)</option>
                      </select>
                    </div>

                    {/* Aspect Ratio Selector */}
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider pl-1 mb-2">
                        Aspect Ratio Canvas
                      </label>
                      <select
                        value={imageAspectRatio}
                        onChange={(e) => setImageAspectRatio(e.target.value as '1:1' | '16:9' | '3:4')}
                        className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-200 bg-slate-50 rounded-xl focus:outline-none"
                      >
                        <option value="1:1">Square Card (1:1)</option>
                        <option value="16:9">Widescreen Presentation (16:9)</option>
                        <option value="3:4">Vertical Scientific Slip (3:4)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={imageLoading}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {imageLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImageIcon className="w-4 h-4" />
                    )}
                    <span>Draw Medical Diagram</span>
                  </button>
                </form>
              </div>

              {/* Image Result rendering */}
              <div className="lg:col-span-7 flex flex-col justify-between border border-slate-200 rounded-2xl p-5 bg-slate-50">
                <div className="space-y-3 flex-1 flex flex-col justify-center items-center min-h-[300px]">
                  {imageLoading ? (
                    <div className="text-center space-y-4">
                      <div className="relative inline-block">
                        <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-indigo-600 animate-spin" />
                        <Sparkles className="w-4 h-4 text-amber-500 absolute top-0 right-0 animate-bounce" />
                      </div>
                      <p className="text-xs font-bold text-slate-700">Acro AI is sketching blueprint...</p>
                      <p className="text-[10px] text-slate-400 font-mono">This may take up to 10s depending on resolution {imageSize}</p>
                    </div>
                  ) : imageError ? (
                    (() => {
                      const errInfo = parseGeminiError(imageError);
                      return (
                        <div className="w-full text-left border border-rose-200 bg-rose-50/50 rounded-2xl p-6 space-y-3 animate-fadeIn">
                          <div className="flex items-center gap-2.5 text-rose-800">
                            <AlertTriangle className="w-5 h-5 text-rose-500 animate-bounce shrink-0" />
                            <h3 className="font-extrabold text-sm uppercase tracking-wider">
                              {errInfo?.title || 'Canvas Draw Failure'}
                            </h3>
                          </div>
                          <p className="text-xs text-rose-700 leading-relaxed font-semibold font-sans">
                            {errInfo?.message || 'Failed to complete physical anatomical image drawing.'}
                          </p>
                          {errInfo?.isQuota && (
                            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1 mt-1 text-[11px] text-amber-800 font-sans">
                              <p className="font-bold">⚠️ Quota Exhausted Advice:</p>
                              <p className="font-semibold text-amber-700 leading-normal">
                                Image generation models (gemini-3-pro-image-preview) have strict transient batch limits. Keep your prompt clear or wait up to 60 seconds before initiating another render request.
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : generatedImageUrl ? (
                    <div className="space-y-4 w-full animate-fadeIn">
                      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white flex justify-center items-center relative group">
                        <img
                          src={generatedImageUrl}
                          alt="AI generated Medical Schematic"
                          referrerPolicy="no-referrer"
                          className="max-h-[400px] object-contain transition-transform"
                        />
                        <div className="absolute top-2 right-2 px-2 py-1 bg-black/70 backdrop-blur-md rounded-lg text-[9px] font-mono text-emerald-400 border border-emerald-400/20">
                          Verified Model: {imgUsedModel}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <button
                          onClick={saveImageToFirestore}
                          className="flex-1 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Save className="w-4 h-4 text-indigo-500" />
                          <span>Save to Firestore</span>
                        </button>
                        <a
                          href={generatedImageUrl}
                          download={`acro_medical_${imageSize}.png`}
                          className="flex-1 py-2.5 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all text-center cursor-pointer"
                        >
                          <Download className="w-4 h-4 text-teal-400" />
                          <span>Download High Resolution file</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <div className="w-16 h-16 bg-white border border-slate-200 rounded-2xl flex items-center justify-center mx-auto text-slate-300">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                      <p className="text-xs font-bold text-slate-700">No diagram generated yet</p>
                      <p className="text-[10px] text-slate-400 max-w-sm">Provide prompt instructions and select 1K, 2K, or 4K to compile a high-fidelity diagnostic slip diagram.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Permanent Gallery Collection loaded from Firestore */}
            {userSession && (
              <div className="pt-8 border-t border-slate-200 space-y-4">
                <div className="flex justify-between items-center text-left">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest font-mono flex items-center gap-2">
                      <CloudLightning className="w-4 h-4 text-teal-500" />
                      <span>Authenticated Firestore Image Gallery</span>
                    </h3>
                    <p className="text-[10px] text-slate-500">Your permanent cloud-saved illustrations synchronized actively.</p>
                  </div>
                  <button
                    onClick={fetchSavedImages}
                    title="Refresh Gallery"
                    className="p-1.5 hover:bg-slate-100 rounded-lg transition-all text-slate-500"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                {loadingImages ? (
                  <div className="flex justify-center py-6">
                    <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                  </div>
                ) : savedImages.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 text-left">
                    {savedImages.map((img) => (
                      <div key={img.id} className="border border-slate-200 bg-white rounded-xl overflow-hidden p-2 space-y-2 shadow-xs group">
                        <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-50 flex items-center justify-center">
                          <img
                            src={img.imageUrl}
                            alt={img.prompt}
                            referrerPolicy="no-referrer"
                            className="object-cover w-full h-full"
                          />
                          <a
                            href={img.imageUrl}
                            download="firestore_acroc_img.png"
                            className="absolute bottom-2 right-2 p-1.5 bg-black/70 backdrop-blur-md rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <p className="text-[10px] font-semibold text-slate-800 line-clamp-2 leading-tight">
                          {img.prompt}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 bg-slate-50 rounded-2xl text-center border border-dashed border-slate-200">
                    <p className="text-xs font-bold text-slate-400">Your secure Firestore image collection is empty</p>
                    <p className="text-[10px] text-slate-400">Generate a diagram above and persist it directly into your profile records.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
