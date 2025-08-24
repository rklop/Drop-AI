"use client";
import { cn } from "@/lib/utils";
import { useState, useEffect, useRef } from "react";
import { 
  Upload, 
  FileText, 
  Mail, 
  Sparkles, 
  User, 
  Building, 
  Phone, 
  Briefcase,
  CheckCircle,
  ArrowRight,
  Zap,
  Brain,
  Target,
  MessageSquare,
  FileSearch,
  ChevronDown,
  Star,
  Zap as Lightning
} from "lucide-react";

interface ProcessingResult {
  result: string;
  status: string;
}

// Simple markdown renderer for basic formatting
const renderMarkdown = (text: string) => {
  if (!text) return '';
  
  return text
    // Bold text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Italic text
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    // Headers
    .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold mt-6 mb-3">$1</h2>')
    .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-8 mb-4">$1</h1>')
    // Lists
    .replace(/^\* (.*$)/gim, '<li class="ml-4">$1</li>')
    .replace(/^\- (.*$)/gim, '<li class="ml-4">$1</li>')
    // Line breaks
    .replace(/\n/g, '<br>')
    // Wrap lists in ul tags
    .replace(/(<li.*<\/li>)/g, '<ul class="list-disc space-y-1 my-2">$1</ul>')
    // Clean up multiple ul tags
    .replace(/<\/ul>\s*<ul[^>]*>/g, '')
    // Add spacing around headers
    .replace(/(<h[1-3][^>]*>)/g, '<div class="mt-6">$1')
    .replace(/(<\/h[1-3]>)/g, '$1</div>');
};

export default function Home() {
  const [emailContent, setEmailContent] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    company: ""
  });
  const [selectedFunction, setSelectedFunction] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [activeTab, setActiveTab] = useState<'email' | 'pdf'>('email');
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  
  const mainAppRef = useRef<HTMLDivElement>(null);

  const aiFunctions = [
    {
      id: "classify",
      name: "Classify & Route",
      description: "Automatically classify content and determine next actions",
      icon: Target,
      color: "from-blue-500 to-cyan-500"
    },
    {
      id: "extract",
      name: "Extract Information",
      description: "Pull out key details and organize them clearly",
      icon: FileSearch,
      color: "from-emerald-500 to-teal-500"
    },
    {
      id: "reply",
      name: "Generate Reply",
      description: "AI-powered contextual responses",
      icon: MessageSquare,
      color: "from-purple-500 to-pink-500"
    },
    {
      id: "summarize",
      name: "Summarize Content",
      description: "Create concise, actionable summaries",
      icon: Brain,
      color: "from-orange-500 to-red-500"
    },
    {
      id: "action",
      name: "Action Items",
      description: "Identify tasks and next steps",
      icon: CheckCircle,
      color: "from-indigo-500 to-blue-500"
    }
  ];

  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      
      if (mainAppRef.current) {
        const rect = mainAppRef.current.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.8) {
          setIsVisible(true);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);
      setEmailContent("");
      setActiveTab('pdf');
    } else if (file) {
      alert("Please upload a PDF file");
    }
  };

  const processContent = async () => {
    if (!emailContent.trim() && !pdfFile) {
      alert("Please provide either email content or upload a PDF");
      return;
    }

    if (!selectedFunction) {
      alert("Please select an AI function");
      return;
    }

    if (!userData.name || !userData.email) {
      alert("Please provide at least your name and email");
      return;
    }

    setIsProcessing(true);
    setResult(null);

    try {
      let endpoint = "";
      let requestBody: any = {
        user_data: userData,
        function: selectedFunction
      };

      if (pdfFile) {
        const formData = new FormData();
        formData.append("pdf_file", pdfFile);
        formData.append("user_data", JSON.stringify(userData));
        formData.append("function", selectedFunction);
        
        endpoint = "http://127.0.0.1:5001/process_pdf";
        const response = await fetch(endpoint, {
          method: "POST",
          body: formData,
        });
        const data = await response.json();
        setResult(data);
      } else {
        requestBody.email_data = {
          content: emailContent,
          timestamp: new Date().toISOString()
        };
        
        endpoint = "http://127.0.0.1:5001/process_email";
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });
        const data = await response.json();
        setResult(data);
      }
    } catch (error) {
      console.error("Error processing content:", error);
      setResult({
        result: "An error occurred while processing your request.",
        status: "error"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const clearAll = () => {
    setEmailContent("");
    setPdfFile(null);
    setResult(null);
    setSelectedFunction("");
  };

  const scrollToApp = () => {
    mainAppRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen">
      {/* Hero Landing Page */}
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          {/* Floating Stars */}
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`
              }}
            >
              <Star 
                className="text-white/20 w-2 h-2" 
                style={{
                  transform: `translateY(${scrollY * 0.1}px)`
                }}
              />
            </div>
          ))}
          
          {/* Gradient Orbs */}
          <div 
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"
            style={{
              transform: `translate(${scrollY * 0.05}px, ${scrollY * 0.02}px)`
            }}
          />
          <div 
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse"
            style={{
              transform: `translate(${-scrollY * 0.03}px, ${-scrollY * 0.01}px)`
            }}
          />
        </div>

        {/* Main Hero Content */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-4">
          {/* Animated Logo */}
          <div 
            className="mb-8 transform transition-all duration-1000"
            style={{
              transform: `scale(${1 + scrollY * 0.0001}) rotate(${scrollY * 0.01}deg)`
            }}
          >
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-3xl shadow-2xl flex items-center justify-center animate-pulse">
                <Sparkles className="w-16 h-16 text-white animate-bounce" />
              </div>
              {/* Glow effect */}
              <div className="absolute inset-0 w-32 h-32 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-3xl blur-xl opacity-50 animate-pulse" />
            </div>
          </div>

          {/* Hero Text */}
          <h1 
            className="text-6xl md:text-8xl font-bold text-white mb-6 transform transition-all duration-1000"
            style={{
              transform: `translateY(${scrollY * 0.1}px)`
            }}
          >
            Drop AI
          </h1>
          
          <p 
            className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl leading-relaxed transform transition-all duration-1000"
            style={{
              transform: `translateY(${scrollY * 0.05}px)`
            }}
          >
            Transform your emails and documents with AI-powered insights. 
            <span className="font-semibold text-purple-300"> Drop it in, get it done.</span>
          </p>

          {/* Feature Highlights */}
          <div 
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 transform transition-all duration-1000"
            style={{
              transform: `translateY(${scrollY * 0.02}px)`
            }}
          >
            {[
              { icon: Lightning, text: "Lightning Fast", color: "from-yellow-400 to-orange-500" },
              { icon: Brain, text: "AI Powered", color: "from-blue-400 to-cyan-500" },
              { icon: Zap, text: "Smart Processing", color: "from-purple-400 to-pink-500" }
            ].map((feature, i) => (
              <div key={i} className="flex flex-col items-center space-y-3">
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <span className="text-blue-100 font-medium">{feature.text}</span>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <button
            onClick={scrollToApp}
            className="group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300 animate-bounce"
          >
            <span className="flex items-center gap-3">
              Get Started
              <ChevronDown className="w-5 h-5 group-hover:translate-y-1 transition-transform duration-300" />
            </span>
          </button>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <ChevronDown className="w-6 h-6 text-white/60" />
          </div>
        </div>
      </div>

      {/* Main Application */}
      <div 
        ref={mainAppRef}
        className={cn(
          "transition-all duration-1000",
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20"
        )}
      >
        <div className="bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30 dark:from-slate-900 dark:via-slate-800/50 dark:to-slate-900">
          {/* App Header */}
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10"></div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
              <div className="text-center space-y-6">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-2xl">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 bg-clip-text text-transparent dark:from-white dark:via-blue-100 dark:to-purple-100">
                  Ready to Get Started?
                </h2>
                <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
                  Fill in your information and start processing emails and PDFs with AI
                </p>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
              {/* Left Column - Input */}
              <div className="xl:col-span-2 space-y-6">
                {/* User Information Card */}
                <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Your Information</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Name *</label>
                        <input
                          type="text"
                          placeholder="Enter your name"
                          value={userData.name}
                          onChange={(e) => setUserData({...userData, name: e.target.value})}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email *</label>
                        <input
                          type="email"
                          placeholder="Enter your email"
                          value={userData.email}
                          onChange={(e) => setUserData({...userData, email: e.target.value})}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Phone</label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="tel"
                            placeholder="Enter your phone"
                            value={userData.phone}
                            onChange={(e) => setUserData({...userData, phone: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Role</label>
                        <div className="relative">
                          <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Enter your role"
                            value={userData.role}
                            onChange={(e) => setUserData({...userData, role: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          />
                        </div>
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Company</label>
                        <div className="relative">
                          <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Enter your company"
                            value={userData.company}
                            onChange={(e) => setUserData({...userData, company: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Content Input Card */}
                <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                        <FileText className="w-5 h-5 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Content Input</h2>
                    </div>
                    
                    {/* Tab Navigation */}
                    <div className="flex space-x-1 p-1 bg-slate-100 dark:bg-slate-700 rounded-xl mb-6">
                      <button
                        onClick={() => setActiveTab('email')}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200",
                          activeTab === 'email' 
                            ? "bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm" 
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        )}
                      >
                        <Mail className="w-4 h-4" />
                        Email Content
                      </button>
                      <button
                        onClick={() => setActiveTab('pdf')}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200",
                          activeTab === 'pdf' 
                            ? "bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm" 
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        )}
                      >
                        <Upload className="w-4 h-4" />
                        PDF Upload
                      </button>
                    </div>

                    {/* Email Input */}
                    {activeTab === 'email' && (
                      <div className="space-y-4">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Content</label>
                        <textarea
                          placeholder="Paste your email content here... You can include email chains, conversations, or any text content you'd like to process."
                          value={emailContent}
                          onChange={(e) => setEmailContent(e.target.value)}
                          className="w-full px-4 py-4 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 min-h-[200px] resize-none"
                          disabled={!!pdfFile}
                        />
                      </div>
                    )}

                    {/* PDF Upload */}
                    {activeTab === 'pdf' && (
                      <div className="space-y-4">
                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Upload PDF Document</label>
                        <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center hover:border-blue-400 dark:hover:border-blue-500 transition-colors duration-200">
                          <input
                            type="file"
                            accept=".pdf"
                            onChange={handleFileUpload}
                            className="hidden"
                            id="pdf-upload"
                          />
                          <label htmlFor="pdf-upload" className="cursor-pointer">
                            {pdfFile ? (
                              <div className="space-y-3">
                                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                                  <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                                </div>
                                <p className="text-green-600 dark:text-green-400 font-medium">{pdfFile.name}</p>
                                <button
                                  onClick={() => setPdfFile(null)}
                                  className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                                >
                                  Remove PDF
                                </button>
                              </div>
                            ) : (
                              <div className="space-y-4">
                                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto">
                                  <Upload className="w-8 h-8 text-slate-400" />
                                </div>
                                <div>
                                  <p className="text-slate-600 dark:text-slate-400 font-medium">Click to upload PDF</p>
                                  <p className="text-sm text-slate-500 dark:text-slate-500">or drag and drop</p>
                                </div>
                              </div>
                            )}
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Function Selection */}
                <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Select AI Function</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {aiFunctions.map((func) => {
                        const IconComponent = func.icon;
                        return (
                          <label key={func.id} className="relative cursor-pointer group">
                            <input
                              type="radio"
                              name="function"
                              value={func.id}
                              checked={selectedFunction === func.id}
                              onChange={(e) => setSelectedFunction(e.target.value)}
                              className="sr-only"
                            />
                            <div className={cn(
                              "p-4 rounded-xl border-2 transition-all duration-200 group-hover:scale-[1.02]",
                              selectedFunction === func.id
                                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg"
                                : "border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 hover:border-slate-300 dark:hover:border-slate-500"
                            )}>
                              <div className="flex items-start gap-3">
                                <div className={cn(
                                  "w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-r",
                                  func.color
                                )}>
                                  <IconComponent className="w-5 h-5 text-white" />
                                  </div>
                                <div className="flex-1">
                                  <div className="font-semibold text-slate-900 dark:text-white mb-1">
                                    {func.name}
                                  </div>
                                  <div className="text-sm text-slate-600 dark:text-slate-400">
                                    {func.description}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                  <button
                    onClick={processContent}
                    disabled={isProcessing || (!emailContent.trim() && !pdfFile)}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {isProcessing ? (
                      <div className="flex items-center justify-center gap-3">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Processing with AI...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-3">
                        <Sparkles className="w-5 h-5" />
                        Process with AI
                      </div>
                    )}
                  </button>
                  <button
                    onClick={clearAll}
                    className="px-6 py-4 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-colors duration-200"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Right Column - Results & Info */}
              <div className="space-y-6">
                {/* Results Card */}
                <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-slate-700/50 shadow-xl sticky top-6">
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                        <Brain className="w-5 h-5 text-white" />
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">AI Results</h2>
                    </div>
                    
                    {isProcessing && (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 font-medium">Processing your content...</p>
                        <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">This may take a few moments</p>
                      </div>
                    )}

                    {result && !isProcessing && (
                      <div className="space-y-4">
                        <div className={cn(
                          "p-4 rounded-xl border",
                          result.status === "error" 
                            ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800" 
                            : "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800"
                        )}>
                          <div className="flex items-center gap-2 mb-3">
                            <div className={cn(
                              "w-6 h-6 rounded-full flex items-center justify-center",
                              result.status === "error" 
                                ? "bg-red-100 dark:bg-red-800" 
                                : "bg-emerald-100 dark:bg-emerald-800"
                            )}>
                              {result.status === "error" ? (
                                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                              ) : (
                                <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                              )}
                            </div>
                            <span className={cn(
                              "text-sm font-medium",
                              result.status === "error" 
                                ? "text-red-800 dark:text-red-200" 
                                : "text-emerald-800 dark:text-emerald-200"
                            )}>
                              {result.status === "error" ? "Error" : "Success"}
                            </span>
                          </div>
                          <div 
                            className={cn(
                              "text-sm leading-relaxed",
                              result.status === "error" 
                                ? "text-red-700 dark:text-red-300" 
                                : "text-emerald-700 dark:text-emerald-300"
                            )}
                            dangerouslySetInnerHTML={{ __html: renderMarkdown(result.result) }}
                          />
                        </div>
                      </div>
                    )}

                    {!result && !isProcessing && (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Sparkles className="w-8 h-8 text-slate-400" />
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Ready to process</p>
                        <p className="text-sm text-slate-400 dark:text-slate-500 mt-2">Select content and an AI function to get started</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* How to Use Card */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-200/50 dark:border-blue-800/50 p-6">
                  <h3 className="font-bold text-blue-900 dark:text-blue-100 mb-4 flex items-center gap-2">
                    <ArrowRight className="w-5 h-5" />
                    How to Use Drop AI
                  </h3>
                  <ol className="list-decimal list-inside space-y-3 text-sm text-blue-800 dark:text-blue-200">
                    <li className="leading-relaxed">
                      <span className="font-medium">Fill in your information</span>
                      <br />
                      <span className="text-blue-700 dark:text-blue-300">Name and email are required</span>
                    </li>
                    <li className="leading-relaxed">
                      <span className="font-medium">Add your content</span>
                      <br />
                      <span className="text-blue-700 dark:text-blue-300">Paste emails or upload PDFs</span>
                    </li>
                    <li className="leading-relaxed">
                      <span className="font-medium">Choose AI function</span>
                      <br />
                      <span className="text-blue-700 dark:text-blue-300">Select what you want AI to do</span>
                    </li>
                    <li className="leading-relaxed">
                      <span className="font-medium">Process & review</span>
                      <br />
                      <span className="text-blue-700 dark:text-blue-300">Get AI-powered insights instantly</span>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
