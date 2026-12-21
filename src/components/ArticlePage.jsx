import React, { useEffect } from 'react';
import { ArrowLeft, Bookmark, Share2, Check } from 'lucide-react';
import { getAuthorById } from '../data/authors';
import { updatePageSeo, buildArticleJsonLd } from '../utils/seo';

export default function ArticlePage({ 
  article, 
  allArticles = [],
  onSelectArticle, 
  onSelectAuthor, 
  onSelectCategory,
  onBackToHome,
  isSaved,
  onToggleSave
}) {
  const [copied, setCopied] = React.useState(false);

  const author = getAuthorById(article?.authorId || article?.author);

  useEffect(() => {
    if (article) {
      const authorObj = getAuthorById(article.authorId || article.author);
      updatePageSeo({
        title: article.title,
        description: article.metaDescription || article.excerpt,
        canonicalPath: `/${article.slug || article.id}`,
        ogType: 'article',
        image: article.heroImage || article.image,
        imageAlt: article.heroImageAlt || article.title,
        author: authorObj?.name || article.author,
        publishedTime: article.date ? new Date(article.date).toISOString() : undefined,
        modifiedTime: article.date ? new Date(article.date).toISOString() : undefined,
        section: article.categoryName || article.category,
        jsonLd: buildArticleJsonLd(article, authorObj)
      });
    }
  }, [article?.id, article?.slug, article?.title, article?.metaDescription, article?.excerpt]);

  if (!article) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-black uppercase">Article Not Found</h2>
        <p className="text-xs text-gray-500">The story you are looking for may have been relocated.</p>
        <button
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 bg-black text-white px-5 py-2 text-xs font-bold uppercase tracking-widest hover:bg-[#C8102E] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>RETURN TO HOME</span>
        </button>
      </div>
    );
  }

  // 5 latest articles for the left sidebar (excluding current article)
  const latestArticles = allArticles
    .filter((a) => a.id !== article.id)
    .slice(0, 5);

  // Related articles in the same category
  const relatedArticles = allArticles.filter(
    (a) => a.category === article.category && a.id !== article.id
  ).slice(0, 3);

  // Single most relevant internal link for below FAQ
  const relatedInternalArticle = React.useMemo(() => {
    if (!Array.isArray(allArticles) || allArticles.length === 0) return null;
    const candidates = allArticles.filter(a => a.id !== article.id && a.slug !== article.slug);
    if (candidates.length === 0) return null;

    // Priority 1: Same category
    const sameCat = candidates.find(a => 
      (a.category && article.category && a.category.toLowerCase() === article.category.toLowerCase()) ||
      (a.categoryName && article.categoryName && a.categoryName.toLowerCase() === article.categoryName.toLowerCase())
    );
    if (sameCat) return sameCat;

    // Priority 2: Tag match
    const currentTags = (article.tags || []).map(t => t.toLowerCase());
    const tagMatch = candidates.find(a => 
      (a.tags || []).some(t => currentTags.includes(t.toLowerCase()))
    );
    if (tagMatch) return tagMatch;

    // Priority 3: Latest candidate
    return candidates[0];
  }, [article?.id, article?.slug, article?.category, article?.tags, allArticles]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const renderParagraphWithLinks = (text) => {
    if (!text || typeof text !== 'string') return text;
    const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
    if (!regex.test(text)) return text;
    regex.lastIndex = 0;

    const elements = [];
    let lastIdx = 0;
    let match;
    let key = 0;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        elements.push(text.substring(lastIdx, match.index));
      }
      const rawLabel = match[1];
      const href = match[2];
      const isNofollow = rawLabel.endsWith('|nofollow');
      const label = isNofollow ? rawLabel.slice(0, -'|nofollow'.length) : rawLabel;

      const isExternal = href.startsWith('http://') || href.startsWith('https://');
      const relAttr = isExternal
        ? (isNofollow ? 'nofollow noopener noreferrer' : 'noopener noreferrer')
        : undefined;
      elements.push(
        <a
          key={key++}
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={relAttr}
          className="text-[#C8102E] font-medium underline underline-offset-4 hover:text-[#9B0D23] transition-colors"
          onClick={(e) => {
            if (href.startsWith('/')) {
              const targetSlug = href.replace(/^\//, '');
              const targetArt = allArticles?.find(a => (a.slug === targetSlug || a.id === targetSlug));
              if (targetArt && onSelectArticle) {
                e.preventDefault();
                onSelectArticle(targetArt);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }
          }}
        >
          {label}
        </a>
      );
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < text.length) {
      elements.push(text.substring(lastIdx));
    }
    return elements;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fadeIn pb-16">
      
      {/* 1. TOP BREADCRUMB NAVIGATION */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-4 text-xs">
        <nav className="flex items-center gap-2 text-gray-500 uppercase tracking-widest text-[10px] font-bold">
          <a 
            href="/"
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                onBackToHome();
              }
            }}
            className="hover:text-black transition"
          >
            HOME
          </a>
          <span>/</span>
          <a 
            href={`/category/${article.category}`}
            onClick={(e) => {
              if (!e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                onSelectCategory(article.category);
              }
            }}
            className="text-gray-500 hover:text-black transition"
          >
            {article.categoryName || article.category}
          </a>
        </nav>

        <a
          href={`/category/${article.category}`}
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey) {
              e.preventDefault();
              onSelectCategory(article.category);
            }
          }}
          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-black hover:text-[#C8102E] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>BACK TO {article.categoryName ? article.categoryName.toUpperCase() : 'STORIES'}</span>
        </a>
      </div>

      {/* 2. TWO-COLUMN LAYOUT: LEFT SIDEBAR + RIGHT MAIN ARTICLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start pt-2">
        
        {/* LEFT SIDEBAR: LATEST EDITORIAL STORIES (5-6 ARTICLES) - STUCK / FIXED IN PLACE ON SCROLL */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto no-scrollbar order-2 lg:order-1 border-t-2 lg:border-t-0 border-black pt-8 lg:pt-0 pr-0 lg:pr-2">
          <div className="border-b-2 border-black pb-2 flex items-center justify-between">
            <h3 className="font-serif text-base sm:text-lg font-bold uppercase tracking-tight text-black">
              Latest Stories
            </h3>
            <span className="text-[9px] font-black tracking-widest text-[#C8102E] uppercase">
              EDITORIAL
            </span>
          </div>

          <div className="divide-y divide-gray-200">
            {latestArticles.map((item) => (
              <a
                key={item.id}
                href={`/${item.slug}`}
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    onSelectArticle(item);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="py-3.5 first:pt-0 last:pb-0 group cursor-pointer flex gap-3.5 items-start transition block"
              >
                {/* Thumbnail */}
                <div className="w-20 aspect-[4/3] bg-gray-100 overflow-hidden border border-gray-200 group-hover:border-black shrink-0 transition">
                  <img
                    src={item.heroImage || item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    loading="lazy"
                  />
                </div>

                {/* Content */}
                <div className="space-y-1 flex-1 min-w-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#C8102E] block">
                    {item.categoryName || item.category}
                  </span>
                  <h4 className="font-serif text-xs sm:text-sm font-bold text-black group-hover:text-[#C8102E] transition leading-snug line-clamp-2">
                    {item.title}
                  </h4>
                  <div className="text-[9px] text-gray-500 font-medium flex items-center gap-1.5 pt-0.5">
                    <span>{item.date}</span>
                    <span>|</span>
                    <span className="text-black font-semibold">{item.readTime}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </aside>

        {/* RIGHT MAIN ARTICLE COLUMN */}
        <main className="lg:col-span-8 space-y-8 order-1 lg:order-2">
          
          {/* Header & Meta */}
          <div className="space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C8102E] block">
              {article.categoryName || article.category}
            </span>

            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#111111] leading-[1.18] tracking-tight">
              {article.title}
            </h1>

            {/* Byline and Meta Info */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 border-t border-b border-gray-200 text-xs text-black">
              <div className="flex items-center gap-3">
                <a
                  href={`/author/${author.id}`}
                  onClick={(e) => {
                    if (!e.ctrlKey && !e.metaKey) {
                      e.preventDefault();
                      onSelectAuthor(author.id);
                    }
                  }}
                  className="flex items-center gap-2.5 hover:text-[#C8102E] transition text-left group"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-300 group-hover:border-[#C8102E] transition shrink-0 bg-white">
                    <img 
                      src={author.avatar} 
                      alt={author.name}
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <span className="font-bold text-[11px] uppercase tracking-wider text-black group-hover:text-[#C8102E]">
                    BY {author.name}
                  </span>
                </a>

                <span className="text-gray-300">|</span>
                <span className="text-gray-600 text-[11px]">{article.date}</span>

                <span className="text-gray-300 hidden sm:inline">|</span>
                <span className="text-gray-600 text-[11px] hidden sm:inline">{article.readTime}</span>
              </div>

              {/* Save and Share */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleSave(article.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider border transition ${
                    isSaved
                      ? 'bg-[#C8102E] text-white border-[#C8102E]'
                      : 'bg-white text-black border-gray-300 hover:border-black'
                  }`}
                >
                  <Bookmark className="w-3 h-3" />
                  <span>{isSaved ? 'SAVED' : 'SAVE'}</span>
                </button>

                <button
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-bold uppercase tracking-wider border border-gray-300 hover:border-black transition text-black bg-white"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-green-600" />
                      <span className="text-green-600">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3 h-3" />
                      <span>SHARE</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* UK ASA & Google Product Review Affiliate / Editorial Disclosure */}
            <div className="bg-[#FAF9F6] border-l-2 border-gray-400 px-3.5 py-2 text-[11px] leading-relaxed text-gray-600">
              <strong className="text-black uppercase tracking-wider text-[10px]">Editorial &amp; Affiliate Disclosure:</strong> LUMAA HOME is reader-supported. Our editors independently research, test, and specify every material and product featured. When you purchase through retailer links on our site, we may earn an affiliate commission at no extra cost to you, in accordance with UK ASA guidelines.
            </div>
          </div>

          {/* Hero Image */}
          <figure className="space-y-2">
            <div className="aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-gray-100 border border-gray-200">
              <img
                src={article.heroImage || article.image}
                alt={article.heroImageAlt || article.title}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            {article.imageAlt && (
              <figcaption className="text-center font-serif italic text-xs text-gray-500 pt-1">
                {article.imageAlt}
              </figcaption>
            )}
          </figure>

          {/* Main Article Body */}
          <div className="text-[#1a1a1a] text-base sm:text-lg leading-[1.85] font-sans space-y-6 pt-2 [&>p]:leading-[1.85] [&>p]:text-[#1a1a1a] [&>p.lead]:text-xl [&>p.lead]:font-serif [&>p.lead]:leading-relaxed [&>p.lead]:text-[#111111] [&>h2]:font-serif [&>h2]:text-2xl sm:[&>h2]:text-3xl [&>h2]:font-semibold [&>h2]:text-[#111111] [&>h2]:pt-10 [&>h2]:pb-2 [&>h2]:border-b [&>h2]:border-gray-200 [&>h2]:mb-4 [&>h2]:leading-snug [&>h3]:font-serif [&>h3]:text-xl sm:[&>h3]:text-2xl [&>h3]:font-medium [&>h3]:text-[#222222] [&>h3]:pt-6 [&>h3]:mb-3 [&>h3]:leading-snug [&>blockquote]:my-8 [&>blockquote]:py-4 [&>blockquote]:px-6 [&>blockquote]:border-l-2 [&>blockquote]:border-[#C8102E] [&>blockquote]:bg-[#FAF9F6] [&>blockquote]:font-serif [&>blockquote]:italic [&>blockquote]:text-xl sm:[&>blockquote]:text-2xl [&>blockquote]:text-[#111111] [&>blockquote]:leading-relaxed [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2">
            {article.content && typeof article.content === 'string' ? (
              <div dangerouslySetInnerHTML={{ __html: article.content }} />
            ) : Array.isArray(article.content) ? (
              article.content.map((section, idx) => (
                <React.Fragment key={idx}>
                  <div className="space-y-4">
                    {section.heading && (
                      section.level === 'h3' ? (
                        <h3 className="font-serif text-xl sm:text-[1.4rem] font-medium text-[#222222] pt-4 mb-2 leading-snug">
                          {section.heading}
                        </h3>
                      ) : (
                        <h2 className="font-serif text-2xl sm:text-[1.75rem] font-semibold text-[#111111] pt-8 pb-1.5 border-b border-gray-100 mb-3 leading-snug">
                          {section.heading}
                        </h2>
                      )
                    )}

                    {section.image && (
                      <figure className="my-6 space-y-2">
                        <div className="aspect-[16/10] overflow-hidden bg-gray-100 border border-gray-200">
                          <img
                            src={typeof section.image === 'object' && section.image?.url ? section.image.url : section.image}
                            alt={section.imageAlt || (typeof section.image === 'object' && section.image?.alt) || section.heading || article.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        {(section.imageCaption || (typeof section.image === 'object' && section.image?.caption)) && (
                          <figcaption className="text-center font-serif italic text-xs text-gray-500 pt-1">
                            {section.imageCaption || (typeof section.image === 'object' && section.image?.caption)}
                          </figcaption>
                        )}
                      </figure>
                    )}

                    {Array.isArray(section.body) ? (
                      section.body.map((pText, pIdx) => (
                        <p key={pIdx} className="text-[#1a1a1a] leading-[1.85] text-base sm:text-lg font-normal mb-4 last:mb-0">
                          {renderParagraphWithLinks(pText.trim())}
                        </p>
                      ))
                    ) : typeof section.body === 'string' ? (
                      section.body.split(/\n+/).filter(p => Boolean(p.trim())).map((pText, pIdx) => (
                        <p key={pIdx} className="text-[#1a1a1a] leading-[1.85] text-base sm:text-lg font-normal mb-4 last:mb-0">
                          {renderParagraphWithLinks(pText.trim())}
                        </p>
                      ))
                    ) : null}

                    {Array.isArray(section.bullets) && section.bullets.length > 0 && (
                      <ul className="my-5 space-y-2.5 pl-1">
                        {section.bullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex items-start gap-3 text-[#1a1a1a] text-base sm:text-lg leading-relaxed">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E] mt-2.5 shrink-0" />
                            <span>{renderParagraphWithLinks(bullet)}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.table && Array.isArray(section.table.headers) && Array.isArray(section.table.rows) && (
                      <div className="my-6 overflow-x-auto border border-gray-200">
                        <table className="w-full text-left border-collapse text-xs sm:text-sm">
                          <thead>
                            <tr className="bg-[#FAF9F6] border-b border-gray-300 text-black font-bold uppercase tracking-wider text-[11px]">
                              {section.table.headers.map((th, thIdx) => (
                                <th key={thIdx} className="py-3 px-4 border-r last:border-r-0 border-gray-200">{th}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {section.table.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-gray-50/70">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="py-3 px-4 border-r last:border-r-0 border-gray-200 text-gray-800 leading-relaxed">{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  {/* Internal link injected after 3rd section (index 2) inside the article body */}
                  {idx === 2 && relatedInternalArticle && (
                    <div className="my-8 rounded-r-lg border-l-4 border-[#C8102E] bg-[#fcfbf9] border-y border-r border-gray-200/90 p-4 sm:p-5 shadow-sm">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Bookmark className="w-4 h-4 text-[#C8102E] shrink-0 fill-[#C8102E]/10" />
                          <span className="text-xs sm:text-[13px] font-bold uppercase tracking-wider text-[#C8102E]">
                            READ ALSO THIS
                          </span>
                        </div>
                        <div className="pt-2 border-t border-gray-100 flex items-start gap-2.5 text-sm sm:text-[15px] leading-relaxed">
                          <span className="text-[#C8102E] font-bold text-base leading-tight select-none">|</span>
                          <div className="font-sans">
                            <span className="font-bold uppercase text-[11px] sm:text-xs tracking-wider text-gray-900 mr-2">
                              {(relatedInternalArticle.categoryName || relatedInternalArticle.category || 'ARCHITECTURE')}:
                            </span>
                            <a
                              href={`/${relatedInternalArticle.slug}`}
                              onClick={(e) => {
                                if (!e.ctrlKey && !e.metaKey) {
                                  e.preventDefault();
                                  onSelectArticle(relatedInternalArticle);
                                }
                              }}
                              className="font-serif font-bold text-[#C8102E] hover:underline text-left inline hover:text-[#9b0b22] transition-colors cursor-pointer"
                            >
                              {relatedInternalArticle.title}
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              ))
            ) : null}
          </div>

          {/* Frequently Asked Questions (Topic-Specific Reader FAQ) */}
          {Array.isArray(article.faqs) && article.faqs.length > 0 && (
            <section className="space-y-6 pt-6 border-t border-gray-200">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#C8102E]">
                  EXPERT ADVICE
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-black">
                  Frequently Asked Questions
                </h3>
              </div>

              <div className="divide-y divide-gray-200 border-t border-b border-gray-200">
                {article.faqs.map((faq, fIdx) => (
                  <div key={fIdx} className="py-4 space-y-2">
                    <h4 className="font-serif text-base sm:text-lg font-bold text-[#111111] leading-snug">
                      {faq.question}
                    </h4>
                    <p className="text-sm sm:text-base text-gray-700 leading-relaxed font-sans">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}


          {/* Editorial Separator */}
          <div className="text-center py-6 text-gray-400 font-serif text-lg tracking-[0.5em]">
            | | |
          </div>

          {/* Author Signature (Clean & Minimalist) */}
          <section className="border-t border-b border-gray-200 py-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full overflow-hidden border border-gray-300 shrink-0 bg-white">
                <img 
                  src={author.avatar} 
                  alt={author.name}
                  className="w-full h-full object-cover" 
                />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-base font-bold text-black">
                    {author.name}
                  </h3>
                  <a
                    href={`/author/${author.id}`}
                    onClick={(e) => {
                      if (!e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        onSelectAuthor(author.id);
                      }
                    }}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#C8102E] hover:underline cursor-pointer"
                  >
                    VIEW PROFILE &rarr;
                  </a>
                </div>
                <p className="text-xs text-gray-600 font-medium">
                  {author.role} | {author.location}
                </p>
                <p className="text-xs text-[#222222] leading-relaxed pt-1">
                  {author.bio}
                </p>
              </div>
            </div>
          </section>
        </main>

      </div>

      {/* 3. BOTTOM RELATED STORIES */}
      {relatedArticles.length > 0 && (
        <section className="space-y-6 pt-12 border-t-2 border-black">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl sm:text-2xl font-bold uppercase text-black">
              More in {article.categoryName || article.category}
            </h3>
            <a
              href={`/category/${article.category}`}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey) {
                  e.preventDefault();
                  onSelectCategory(article.category);
                }
              }}
              className="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] hover:underline cursor-pointer"
            >
              EXPLORE ALL &rarr;
            </a>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {relatedArticles.map((rel) => (
              <a
                key={rel.id}
                href={`/${rel.slug}`}
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    onSelectArticle(rel);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="group cursor-pointer space-y-3 flex flex-col justify-between border-b border-gray-200 pb-4 block"
              >
                <div className="space-y-2">
                  <div className="aspect-[16/10] bg-gray-100 overflow-hidden border border-gray-200 group-hover:border-black transition">
                    <img 
                      src={rel.heroImage || rel.image} 
                      alt={rel.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                    />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#C8102E] block">
                    {rel.categoryName || rel.category}
                  </span>
                  <h4 className="font-serif text-sm sm:text-base font-bold text-black group-hover:text-[#C8102E] transition leading-snug line-clamp-2">
                    {rel.title}
                  </h4>
                </div>
                <div className="text-[10px] font-medium text-gray-600 uppercase tracking-wider flex items-center justify-between pt-1">
                  <span>BY {rel.author}</span>
                  <span className="text-black font-bold">{rel.readTime}</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
