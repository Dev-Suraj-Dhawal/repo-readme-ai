"use client";

import React, { useState } from 'react';
import { ArrowRight, Github, Wand2, Terminal, Loader2, CheckCircle2, Copy, Sparkles, LogOut } from 'lucide-react';


import { DiffViewer } from "@/components/DiffViewer";
import { BenchmarkToggle } from "@/components/BenchmarkToggle";
import { ReadmePreview } from "@/components/ReadmePreview";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Home() {

  const { data: session, status } = useSession();

  const [repoUrl, setRepoUrl] = useState('');

  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState('');

  const [error, setError] = useState('');

  const [copied, setCopied] = useState(false);



  const [markdown, setMarkdown] = useState("");

  const [previousMarkdown, setPreviousMarkdown] = useState("");

  const [theme, setTheme] = useState("dark");

  const [audience, setAudience] = useState("startup");

  const [benchmarkMode, setBenchmarkMode] = useState(false);



  const handleGenerate = async () => {

    if (!session) {

      setError('Please sign in with GitHub first');

      return;

    }



    // Debug logging - Check session data

    console.log('🔍 Session Debug:', {

      hasSession: !!session,

      user: session.user?.name,

      email: session.user?.email,

      hasAccessToken: !!(session as any).accessToken,

      sessionKeys: Object.keys(session),

      fullSession: session

    });



    if (!repoUrl) return setError('Please enter a GitHub URL');



    setLoading(true);

    setError('');

    setResult('');



    try {

      console.log('📤 Sending request to /api/generate');

      console.log('📦 Request payload:', { repoUrl });



      const response = await fetch('/api/generate', {

        method: 'POST',

        headers: { 'Content-Type': 'application/json' },

        body: JSON.stringify({

          repoUrl,

          benchmarkMode,

          audience

        }),

      });



      console.log('📥 Response status:', response.status);

      console.log('📥 Response headers:', Object.fromEntries(response.headers.entries()));



      if (!response.ok) {

        const errorData = await response.json();

        console.error('❌ Error response:', errorData);

        throw new Error(errorData.error || `HTTP ${response.status}`);

      }



      const data = await response.json();

      console.log('✅ Success! Data received')

      console.log('📊 Response metadata:', data.meta);



      setPreviousMarkdown(markdown);

      setMarkdown(data.markdown);

      setResult(data.markdown); // keep for backward compatibility

    } catch (err: any) {

      console.error('💥 Generation error:', err);

      setError(err.message || 'Something went wrong. Check your API keys.');

    } finally {

      setLoading(false);

    }

  };



  const copyToClipboard = async () => {

    try {

      await navigator.clipboard.writeText(result);

      setCopied(true);

      console.log('📋 Copied to clipboard');

      setTimeout(() => setCopied(false), 2000);

    } catch (err) {

      console.error('Failed to copy:', err);

    }

  };



  // Debug session changes

  React.useEffect(() => {

    console.log('🔄 Session status changed:', status);

    if (session) {

      console.log('✅ User signed in:', session.user?.name);

      console.log('🔑 Access token present:', !!session.accessToken);

    }

  }, [session, status]);



  return (

    <main className="min-h-screen bg-[#030712] text-slate-200 selection:bg-blue-500/30">

      {/* Glow Effect */}

      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-[500px] bg-blue-600/10 blur-[120px] pointer-events-none" />



      {/* Navbar */}

      <nav className="relative z-10 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto border-b border-slate-800/50">

        <div className="flex items-center gap-2 font-bold text-xl tracking-tight">

          <div className="bg-blue-600 p-1.5 rounded-lg">

            <Sparkles className="w-5 h-5 text-white" />

          </div>

          <span>GitDocs<span className="text-blue-500">Pro</span></span>

        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">

          <a href="#features" className="hover:text-white transition-colors">Features</a>

          <a href="#footer" className="hover:text-white transition-colors">About</a>

          <a href="https://github.com/Dev-Suraj-Dhawal" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1">

            <Github className="w-4 h-4" />

            GitHub

          </a>

        </div>



        {/* Auth Button */}

        {status === "loading" ? (

          <div className="bg-slate-800 px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">

            <Loader2 className="w-4 h-4 animate-spin" />

            <span>Loading...</span>

          </div>

        ) : session ? (

          <div className="flex items-center gap-3">

            <div className="flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-full">

              <img

                src={session.user?.image || ''}

                alt="Avatar"

                className="w-6 h-6 rounded-full"

              />

              <span className="text-sm font-medium">{session.user?.name}</span>

            </div>

            <button

              onClick={() => {

                console.log('🚪 Signing out...');

                signOut();

              }}

              className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2"

            >

              <LogOut className="w-4 h-4" />

              Sign Out

            </button>

          </div>

        ) : (

          <button

            onClick={() => {

              console.log('🔐 Initiating GitHub sign in...');

              signIn('github');

            }}

            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2"

          >

            <Github className="w-4 h-4" />

            Sign In with GitHub

          </button>

        )}

      </nav>



      {/* Hero Section */}

      <section className="relative z-10 pt-20 pb-16 px-6 max-w-5xl mx-auto text-center">

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-8 animate-fade-in">

          <span className="relative flex h-2 w-2">

            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>

            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>

          </span>

          {session ? '✨ Unlimited README Generation' : 'Sign In to Get Started'}

        </div>



        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">

          The README your <br /> code deserves.

        </h1>



        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">

          {session

            ? 'Paste a link. Get a professional, verified, and visually stunning documentation suite. 101% accurate installation steps guaranteed.'

            : 'Sign in with GitHub to generate unlimited professional READMEs using your own repositories.'

          }

        </p>



        {/* Input Area */}

        <div className="max-w-2xl mx-auto group">

          <div className={`flex flex-col md:flex-row gap-3 p-2 rounded-2xl bg-slate-900/50 border ${error ? 'border-red-500/50' : 'border-slate-800'} backdrop-blur-xl transition-all group-hover:border-slate-700 shadow-2xl`}>

            <div className="flex-1 flex items-center px-4 py-3 gap-3">

              <Github className="w-5 h-5 text-slate-500" />

              <input

                value={repoUrl}

                onChange={(e) => setRepoUrl(e.target.value)}

                placeholder={session ? "https://github.com/username/repo" : "Sign in to start generating"}

                disabled={!session}

                className="bg-transparent w-full outline-none text-white placeholder:text-slate-600 disabled:opacity-50"

              />

              {session && (
                <div className="flex flex-wrap justify-center gap-4 mt-6">
                  <BenchmarkToggle
                    value={audience}
                    onChange={setAudience}
                  />
                  <button
                    onClick={() => setBenchmarkMode(v => !v)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold border transition
                      ${benchmarkMode
                        ? "bg-blue-600 text-white border-blue-500"
                        : "bg-slate-800 text-slate-300 border-slate-700"
                      }`}
                  >
                    Enterprise Benchmark
                  </button>
                </div>
              )}

            </div>

            <button

              onClick={handleGenerate}

              disabled={loading || !session}

              className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"

            >

              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}

              {loading ? 'Analyzing...' : 'Generate'}

            </button>

          </div>

          {error && <p className="text-red-400 text-sm mt-3 flex items-center justify-center gap-1">⚠ {error}</p>}

        </div>

      </section>



      {/* Result Section */}

      {result && (

        <section className="relative z-10 max-w-6xl mx-auto px-6 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">

          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-md">

            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">

              <div className="flex items-center gap-4">

                <div className="flex gap-1.5">

                  <div className="w-3 h-3 rounded-full bg-red-500/50" />

                  <div className="w-3 h-3 rounded-full bg-amber-500/50" />

                  <div className="w-3 h-3 rounded-full bg-green-500/50" />

                </div>

                <span className="text-xs font-mono text-slate-500">README.md — Generated by AI</span>

              </div>

              <button

                onClick={copyToClipboard}

                className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors bg-slate-800 px-3 py-1.5 rounded-lg"

              >

                <Copy className="w-3.5 h-3.5" />

                {copied ? 'Copied!' : 'Copy Markdown'}

              </button>

            </div>

            <div className="p-8 md:p-12 prose prose-invert prose-blue max-w-none overflow-x-auto

              prose-headings:text-white

              prose-h1:text-4xl prose-h1:font-bold prose-h1:mb-6 prose-h1:mt-8

              prose-h2:text-3xl prose-h2:font-bold prose-h2:mt-8 prose-h2:mb-4

              prose-h3:text-2xl prose-h3:font-semibold prose-h3:mt-6 prose-h3:mb-3

              prose-p:text-slate-300 prose-p:leading-relaxed prose-p:my-4

              prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline

              prose-code:text-pink-400 prose-code:bg-slate-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm

              prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-700 prose-pre:rounded-lg prose-pre:p-4

              prose-img:rounded-lg prose-img:shadow-lg prose-img:my-6

              prose-table:border-collapse prose-table:w-full prose-table:my-6

              prose-th:bg-slate-800 prose-th:p-3 prose-th:text-left prose-th:font-semibold

              prose-td:p-3 prose-td:border prose-td:border-slate-700

              prose-li:text-slate-300 prose-li:my-1

              prose-ul:my-4 prose-ol:my-4

              prose-strong:text-white prose-strong:font-bold

              prose-em:text-slate-300

              prose-blockquote:border-l-4 prose-blockquote:border-blue-500 prose-blockquote:pl-4 prose-blockquote:italic

            ">

              <ReadmePreview markdown={result} theme={theme} />



            </div>

          </div>



        </section>



      )}

      {previousMarkdown && markdown && (

        <section className="max-w-6xl mx-auto px-6 pb-20">

          <DiffViewer

            original={previousMarkdown}

            generated={markdown}

          />

        </section>

      )}

      {/* Features Grid */}

      {!result && (

        <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-8">

          <FeatureCard

            icon={<Terminal className="w-6 h-6 text-blue-500" />}

            title="Command Verification"

            desc="Our agent simulates 'npm install' to ensure your documentation actually works for new users."

          />

          <FeatureCard

            icon={<CheckCircle2 className="w-6 h-6 text-emerald-500" />}

            title="Industry Standards"

            desc="Generates badges, license info, and contribution guides used by top-tier open source projects."

          />

          <FeatureCard

            icon={<ArrowRight className="w-6 h-6 text-purple-500" />}

            title="Visual Flowcharts"

            desc="Translates your folder structure into Mermaid.js diagrams for instant architectural clarity."

          />

        </section>

      )}



      {/* Footer */}

      <footer id="footer" className="relative z-10 border-t border-slate-800/50 mt-20">

        <div className="max-w-7xl mx-auto px-6 py-12">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">

            {/* Brand */}

            <div>

              <div className="flex items-center gap-2 font-bold text-xl tracking-tight mb-4">

                <div className="bg-blue-600 p-1.5 rounded-lg">

                  <Sparkles className="w-5 h-5 text-white" />

                </div>

                <span>GitDocs<span className="text-blue-500">Pro</span></span>

              </div>

              <p className="text-slate-400 text-sm leading-relaxed">

                Generate professional, AI-powered README files for your GitHub repositories in seconds.

              </p>

            </div>



            {/* Links */}

            <div>

              <h3 className="font-semibold text-white mb-4">Quick Links</h3>

              <ul className="space-y-2 text-slate-400 text-sm">

                <li>

                  <a href="#features" className="hover:text-white transition-colors">Features</a>

                </li>

                <li>

                  <a href="https://github.com/Dev-Suraj-Dhawal" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">

                    GitHub Profile

                  </a>

                </li>

                <li>

                  <a href="https://www.linkedin.com/in/suraj-dhawal" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">

                    LinkedIn

                  </a>

                </li>

              </ul>

            </div>



            {/* Tech Stack */}

            <div>

              <h3 className="font-semibold text-white mb-4">Built With</h3>

              <ul className="space-y-2 text-slate-400 text-sm">

                <li>⚛️ Next.js 14 + TypeScript</li>

                <li>🤖 OpenAI GPT-4o</li>

                <li>🔐 NextAuth.js</li>

                <li>🎨 Tailwind CSS</li>

              </ul>

            </div>

          </div>



          {/* Bottom Bar */}

          <div className="pt-8 border-t border-slate-800/50 flex flex-col md:flex-row items-center justify-between gap-4">

            <div className="text-slate-400 text-sm text-center md:text-left">

              © {new Date().getFullYear()} GitDocsPro. Created with ❤️ by{' '}

              <a

                href="https://github.com/Dev-Suraj-Dhawal"

                target="_blank"

                rel="noopener noreferrer"

                className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"

              >

                Suraj Dhawal

              </a>

            </div>

            <div className="flex items-center gap-4">

              <a

                href="https://github.com/Dev-Suraj-Dhawal"

                target="_blank"

                rel="noopener noreferrer"

                className="text-slate-400 hover:text-white transition-colors"

              >

                <Github className="w-5 h-5" />

              </a>

              <a

                href="https://www.linkedin.com/in/suraj-dhawal"

                target="_blank"

                rel="noopener noreferrer"

                className="text-slate-400 hover:text-white transition-colors"

              >

                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">

                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />

                </svg>

              </a>

            </div>

          </div>

        </div>

      </footer>

    </main>

  );

}



function FeatureCard({ icon, title, desc }: { icon: any, title: string, desc: string }) {

  return (

    <div className="group p-8 rounded-3xl border border-slate-800 bg-slate-900/20 hover:bg-slate-900/40 hover:border-slate-700 transition-all duration-300">

      <div className="mb-6 p-3 w-fit rounded-2xl bg-slate-800 group-hover:scale-110 transition-transform">{icon}</div>

      <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>

      <p className="text-slate-400 leading-relaxed text-sm">{desc}</p>

    </div>

  )

}

