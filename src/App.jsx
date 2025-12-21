import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Search, ExternalLink, ChevronLeft, ChevronRight, Grid as GridIcon, List, Loader, Eye, EyeOff, ChevronsLeft, ChevronsRight } from 'lucide-react';

const PortfolioPreviewer = () => {
  const [portfolios, setPortfolios] = useState([]);
  const [filteredPortfolios, setFilteredPortfolios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPortfolio, setSelectedPortfolio] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [iframeLoading, setIframeLoading] = useState(false);
  const [showPreviews, setShowPreviews] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const containerRef = useRef(null);

  useEffect(() => {
    fetchPortfolios();
  }, []);

  useEffect(() => {
    const filtered = portfolios.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.role && p.role.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    setFilteredPortfolios(filtered);
    setCurrentPage(1);
  }, [searchTerm, portfolios]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredPortfolios.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPortfolios = filteredPortfolios.slice(startIndex, endIndex);

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fetchPortfolios = async () => {
    try {
      const response = await fetch('https://raw.githubusercontent.com/emmabostian/developer-portfolios/master/README.md');
      const text = await response.text();
      const parsed = parseMarkdown(text);
      setPortfolios(parsed);
      setFilteredPortfolios(parsed);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching portfolios:', error);
      setLoading(false);
    }
  };

  const parseMarkdown = (markdown) => {
    const portfolioList = [];
    const lines = markdown.split('\n');
    
    for (let line of lines) {
      const match = line.match(/^-\s*\[([^\]]+)\]\(([^)]+)\)(?:\s*\[([^\]]+)\])?/);
      if (match) {
        const [, name, url, role] = match;
        if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
          portfolioList.push({
            name: name.trim(),
            url: url.trim(),
            role: role ? role.trim() : 'Developer'
          });
        }
      }
    }
    
    return portfolioList;
  };



  const openPortfolio = (portfolio, index) => {
    setSelectedPortfolio(portfolio);
    setCurrentIndex(index);
    setIframeLoading(true);
  };

  const closePortfolio = () => {
    setSelectedPortfolio(null);
    setIframeLoading(false);
  };

  const navigatePortfolio = (direction) => {
    const newIndex = direction === 'next' 
      ? (currentIndex + 1) % filteredPortfolios.length
      : (currentIndex - 1 + filteredPortfolios.length) % filteredPortfolios.length;
    
    setCurrentIndex(newIndex);
    setSelectedPortfolio(filteredPortfolios[newIndex]);
    setIframeLoading(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-magenta-500 mx-auto mb-4" />
          <p className="text-white text-lg">Loading portfolios...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white flex flex-col">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-40 flex-shrink-0">
        <div className="w-full px-4 py-3">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-2xl font-bold text-magenta-400">
                Developer Portfolio Previewer
              </h1>
              <p className="text-slate-400 text-xs mt-1">
                {filteredPortfolios.length} portfolios • Page {currentPage} of {totalPages || 1}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowPreviews(!showPreviews)}
                className={`p-2 rounded-lg transition ${showPreviews ? 'bg-magenta-600' : 'bg-slate-700 hover:bg-slate-600'}`}
                title={showPreviews ? 'Hide previews' : 'Show previews'}
              >
                {showPreviews ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition ${viewMode === 'grid' ? 'bg-magenta-600' : 'bg-slate-700 hover:bg-slate-600'}`}
              >
                <GridIcon size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition ${viewMode === 'list' ? 'bg-magenta-600' : 'bg-slate-700 hover:bg-slate-600'}`}
              >
                <List size={18} />
              </button>
            </div>
          </div>
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-magenta-500 text-white placeholder-slate-400 text-sm"
            />
          </div>
        </div>
      </header>

      {/* Portfolio Grid/List */}
      <main 
        ref={containerRef}
        className="flex-1 w-full px-4 py-4 overflow-auto"
      >
        {filteredPortfolios.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-400 text-xl">No portfolios found matching "{searchTerm}"</p>
          </div>
        ) : (
          <>
            <div className={viewMode === 'grid' 
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6' 
              : 'space-y-4 max-w-4xl mx-auto'
            }>
              {currentPortfolios.map((portfolio, index) => (
                <PortfolioCard
                  key={`${portfolio.url}-${startIndex + index}`}
                  portfolio={portfolio}
                  index={startIndex + index}
                  showPreview={showPreviews}
                  onOpen={openPortfolio}
                  viewMode={viewMode}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8 pb-4">
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition"
                >
                  <ChevronsLeft size={18} />
                </button>
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition"
                >
                  <ChevronLeft size={18} />
                </button>
                
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => goToPage(pageNum)}
                        className={`w-10 h-10 rounded-lg transition font-medium ${
                          currentPage === pageNum
                            ? 'bg-magenta-600 text-white'
                            : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition"
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition"
                >
                  <ChevronsRight size={18} />
                </button>

                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="ml-4 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-magenta-500"
                >
                  <option value={6}>6 per page</option>
                  <option value={12}>12 per page</option>
                  <option value={24}>24 per page</option>
                  <option value={48}>48 per page</option>
                </select>
              </div>
            )}
          </>
        )}
      </main>

      {/* Preview Modal */}
      {selectedPortfolio && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl w-full max-w-7xl h-[90vh] flex flex-col border border-slate-700">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-700">
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-white">{selectedPortfolio.name}</h2>
                <p className="text-slate-400 text-sm">{selectedPortfolio.role}</p>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigatePortfolio('prev')}
                  className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition"
                >
                  <ChevronLeft size={20} />
                </button>
                
                <span className="text-slate-400 text-sm">
                  {currentIndex + 1} / {filteredPortfolios.length}
                </span>
                
                <button
                  onClick={() => navigatePortfolio('next')}
                  className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition"
                >
                  <ChevronRight size={20} />
                </button>
                
                <a
                  href={selectedPortfolio.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-magenta-600 hover:bg-magenta-700 rounded-lg transition"
                >
                  <ExternalLink size={20} />
                </a>
                
                <button
                  onClick={closePortfolio}
                  className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* iframe Container */}
            <div className="flex-1 relative bg-white">
              {iframeLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                  <div className="text-center">
                    <Loader className="w-12 h-12 animate-spin text-magenta-500 mx-auto mb-4" />
                    <p className="text-white">Loading preview...</p>
                  </div>
                </div>
              )}
              <iframe
                src={selectedPortfolio.url}
                className="w-full h-full"
                title={selectedPortfolio.name}
                onLoad={() => setIframeLoading(false)}
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Portfolio card component
const PortfolioCard = ({ portfolio, index, showPreview, onOpen, viewMode }) => {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    if (!showPreview) {
      setIsVisible(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(entry.isIntersecting);
        });
      },
      { rootMargin: '100px' }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, [showPreview]);

  const getHostname = (url) => {
    try {
      return new URL(url).hostname.replace('www.', '');
    } catch {
      return url;
    }
  };

  if (viewMode === 'list') {
    return (
      <div
        ref={cardRef}
        className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-4 hover:border-magenta-500 transition cursor-pointer group flex items-center gap-4"
        onClick={() => onOpen(portfolio, index)}
      >
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white group-hover:text-magenta-400 transition">
            {portfolio.name}
          </h3>
          <p className="text-slate-400 text-sm">{portfolio.role}</p>
          <p className="text-slate-500 text-xs mt-1">{getHostname(portfolio.url)}</p>
        </div>
        <ExternalLink className="text-slate-500 group-hover:text-magenta-400 transition" size={20} />
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl overflow-hidden hover:border-magenta-500 transition group flex flex-col cursor-pointer"
      onClick={() => onOpen(portfolio, index)}
    >
      {/* Preview area */}
      <div className="relative h-72 bg-slate-900 overflow-hidden flex-shrink-0">
        {showPreview && isVisible ? (
          <>
            <iframe
              src={portfolio.url}
              className="w-full h-full pointer-events-none scale-[0.33] origin-top-left"
              style={{ width: '300%', height: '300%' }}
              title={`Preview of ${portfolio.name}`}
              sandbox="allow-same-origin"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60" />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-900">
            <div className="text-center p-4">
              <Eye className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <p className="text-slate-500 text-xs">
                {showPreview ? 'Loading...' : 'Click eye icon to enable previews'}
              </p>
            </div>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/60 transition-colors opacity-0 group-hover:opacity-100">
          <span className="bg-magenta-600 px-4 py-2 rounded-lg font-semibold text-sm">
            View Full Preview
          </span>
        </div>
      </div>
      
      {/* Card Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white group-hover:text-magenta-400 transition line-clamp-1">
            {portfolio.name}
          </h3>
          <p className="text-slate-400 text-sm mt-1 line-clamp-1">{portfolio.role}</p>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700">
          <div className="text-sm text-slate-500 truncate flex-1 pr-2">
            {getHostname(portfolio.url)}
          </div>
          <ExternalLink className="text-slate-500 group-hover:text-magenta-400 transition flex-shrink-0" size={18} />
        </div>
      </div>
    </div>
  );
};

export default PortfolioPreviewer;

