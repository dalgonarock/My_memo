/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Tag as TagIcon, 
  Hash, 
  Grid, 
  X, 
  MoreVertical,
  Calendar,
  Filter,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

// --- Constants ---

const STORAGE_KEY = 'mymemo.notes';

const SEED_DATA: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "브랜드 아이덴티티를 유지하기 위한 디자인 가이드라인입니다. 폰트는 Inter, 메인 컬러는 Indigo-600을 사용합니다.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 디자인 오브 에브리데이 띵스\n3. 타이포그래피의 탄생",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "AI 기반의 개인 메모 관리 도구. 태그 자동 추천 및 스마트 검색 기능 포함.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString(),
  }
];

// --- Components ---

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formTags, setFormTags] = useState('');

  // Initialization
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse notes", e);
        setNotes(SEED_DATA);
      }
    } else {
      setNotes(SEED_DATA);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (notes.length > 0 || localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes]);

  // Derived State
  const tagsWithCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesTag = !selectedTag || note.tags.includes(selectedTag);
      
      return matchesSearch && matchesTag;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, searchQuery, selectedTag]);

  // Handlers
  const handleOpenModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setFormTitle(note.title);
      setFormBody(note.body);
      setFormTags(note.tags.join(', '));
    } else {
      setEditingNote(null);
      setFormTitle('');
      setFormBody('');
      setFormTags('');
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const tags = formTags.split(',').map(t => t.trim()).filter(t => t !== '');
    
    if (editingNote) {
      setNotes(prev => prev.map(n => n.id === editingNote.id ? {
        ...n,
        title: formTitle,
        body: formBody,
        tags,
        updatedAt: new Date().toISOString()
      } : n));
    } else {
      const newNote: Note = {
        id: Date.now(),
        title: formTitle,
        body: formBody,
        tags,
        updatedAt: new Date().toISOString()
      };
      setNotes(prev => [newNote, ...prev]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex text-slate-50 font-sans selection:bg-indigo-500/30">
      {/* Mesh Background */}
      <div className="mesh-bg">
        <div className="orb w-[500px] h-[500px] bg-indigo-600 -top-24 -right-24 animate-float opacity-30" />
        <div className="orb w-[600px] h-[600px] bg-purple-600 -bottom-32 -left-24 animate-float opacity-30" style={{ animationDelay: '2s' }} />
        <div className="orb w-[400px] h-[400px] bg-pink-600 top-1/4 left-10 animate-float opacity-20" style={{ animationDelay: '4s' }} />
      </div>

      {/* Sidebar */}
      <aside className="w-68 glass m-6 rounded-[32px] flex flex-col hidden md:flex shrink-0">
        <div className="p-8 pb-10">
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-3">
            <span className="w-10 h-10 bg-white text-slate-900 rounded-xl flex items-center justify-center font-black">M</span>
            MyMemo
          </h1>
        </div>
        
        <nav className="flex-1 overflow-y-auto px-4 space-y-1">
          <div className="mb-6">
            <button
              onClick={() => setSelectedTag(null)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm transition-all ${
                !selectedTag ? 'bg-white/15 text-white ring-1 ring-white/20' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <span className="flex items-center gap-3">
                <Grid size={18} />
                전체 메모
              </span>
              <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full ring-1 ring-white/10">{notes.length}</span>
            </button>
          </div>

          <div>
            <h2 className="px-4 text-[11px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-4">태그 관리</h2>
            <div className="space-y-1">
              {tagsWithCounts.map(([tag, count]) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm transition-all group ${
                    selectedTag === tag ? 'bg-white/15 text-white ring-1 ring-white/20' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <Hash size={16} className={`shrink-0 ${selectedTag === tag ? 'text-indigo-400' : 'opacity-40'}`} />
                    <span className="truncate">{tag}</span>
                  </div>
                  <span className="text-xs px-2 py-0.5 bg-white/10 rounded-full ring-1 ring-white/5 opacity-60 group-hover:opacity-100 transition-opacity">{count}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen overflow-hidden py-6 pr-6">
        {/* Header */}
        <header className="h-20 glass rounded-[24px] flex items-center px-8 gap-6 mb-6">
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="메모, 태그, 본문 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:bg-white/10 focus:ring-2 focus:ring-white/10 rounded-xl py-2.5 pl-11 pr-4 transition-all text-sm outline-none placeholder:text-slate-500"
            />
          </div>
          
          <button
            onClick={() => handleOpenModal()}
            className="shrink-0 bg-white hover:bg-white/90 text-slate-950 px-6 py-2.5 rounded-xl text-sm font-bold shadow-xl shadow-white/5 transition-all active:scale-95 flex items-center gap-2"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">새 메모</span>
          </button>
        </header>

        {/* Note Grid */}
        <div className="flex-1 overflow-y-auto rounded-[24px]">
          <div className="max-w-full">
            <div className="flex items-center justify-between mb-8 px-2">
              <div>
                <h2 className="text-3xl font-black tracking-tight">
                  {selectedTag ? `#${selectedTag}` : '모든 메모'}
                </h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]"></span>
                  <p className="text-xs text-slate-500 font-medium tracking-wide">
                    {filteredNotes.length}개의 아이디어가 있습니다
                  </p>
                </div>
              </div>
            </div>

            {filteredNotes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredNotes.map((note) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      key={note.id}
                      onClick={() => handleOpenModal(note)}
                      className="group relative glass rounded-[24px] p-6 hover:bg-white/[0.08] hover:border-white/20 transition-all cursor-pointer flex flex-col h-[280px]"
                    >
                      <button
                        onClick={(e) => handleDelete(note.id, e)}
                        className="absolute top-4 right-4 p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>

                      <div className="flex-1 overflow-hidden">
                        <h3 className="font-bold text-lg mb-3 pr-6 line-clamp-1 text-white group-hover:text-indigo-300 transition-colors">
                          {note.title || '제목 없음'}
                        </h3>
                        <p className="text-slate-400 text-sm leading-relaxed line-clamp-5 whitespace-pre-wrap">
                          {note.body}
                        </p>
                      </div>

                      <div className="mt-6">
                        <div className="flex flex-wrap gap-2 mb-4">
                          {note.tags.slice(0, 3).map(tag => (
                            <span 
                              key={tag} 
                              className="px-2.5 py-1 bg-white/5 border border-white/10 text-slate-300 rounded-lg text-[10px] font-bold tracking-wider"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-white/5">
                          <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1.5 uppercase letter-spacing-1">
                            <Calendar size={12} className="opacity-50" />
                            {new Date(note.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="glass h-[400px] flex flex-col items-center justify-center text-slate-500 rounded-[32px] mx-2">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 ring-1 ring-white/10">
                  <Search size={32} className="opacity-20 translate-x-0.5 translate-y-0.5" />
                </div>
                <p className="text-base font-bold text-slate-200">찾으시는 메모가 없어요</p>
                <p className="text-sm opacity-60 mt-1">다른 검색어나 태그로 시도해보세요</p>
                <button 
                  onClick={() => {setSearchQuery(''); setSelectedTag(null);}}
                  className="mt-6 px-6 py-2 bg-white/5 hover:bg-white/10 rounded-full text-xs font-bold transition-all ring-1 ring-white/10"
                >
                  필터 초기화
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl glass rounded-[32px] overflow-hidden"
            >
              <form onSubmit={handleSave} className="flex flex-col h-full max-h-[90vh]">
                <div className="px-10 py-8 border-b border-white/5 flex items-center justify-between">
                  <h2 className="text-2xl font-black tracking-tight">
                    {editingNote ? '메모 수정' : '새로운 아이디어'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="p-10 space-y-8 overflow-y-auto">
                  <div className="space-y-3">
                    <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 px-1">제목</label>
                    <input
                      autoFocus
                      required
                      type="text"
                      placeholder="무엇에 대한 메모인가요?"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="w-full text-3xl font-black border-none focus:ring-0 placeholder:text-slate-700 outline-none p-0 bg-transparent"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 px-1">분류 태그</label>
                    <div className="relative">
                      <TagIcon className="absolute left-0 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                      <input
                        type="text"
                        placeholder="태그를 쉼표로 구분해 입력하세요 (예: 디자인, 업무)"
                        value={formTags}
                        onChange={(e) => setFormTags(e.target.value)}
                        className="w-full pl-7 text-sm border-none focus:ring-0 placeholder:text-slate-700 outline-none p-0 font-bold bg-transparent text-indigo-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-6 border-t border-white/5">
                    <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 px-1">본문 내용</label>
                    <textarea
                      required
                      placeholder="생각을 자유롭게 적어보세요..."
                      value={formBody}
                      onChange={(e) => setFormBody(e.target.value)}
                      className="w-full h-80 text-lg leading-relaxed border-none focus:ring-0 placeholder:text-slate-700 outline-none p-0 resize-none bg-transparent"
                    />
                  </div>
                </div>

                <div className="p-10 bg-white/5 flex items-center justify-end gap-4 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-8 py-3 rounded-2xl text-sm font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="px-10 py-3 bg-white hover:scale-105 transition-all active:scale-95 text-slate-950 rounded-2xl text-sm font-black flex items-center gap-2 shadow-2xl shadow-indigo-500/20"
                  >
                    <Check size={20} />
                    메모 저장
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
