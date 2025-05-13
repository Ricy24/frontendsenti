import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, ChevronDown, Calendar } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import toast from 'react-hot-toast';
import DiaryChat from './DiaryChat';
import { DiaryEntry, DayEntries } from '../types';

interface DiaryEntryCardProps {
  entry: DiaryEntry;
  date: string;
  setDayEntries: React.Dispatch<React.SetStateAction<DayEntries[]>>;
}

const emotionOptions = [
  { value: 'alegre', label: 'Día alegre', icon: '😊', color: 'bg-yellow-100' },
  { value: 'triste', label: 'Día triste', icon: '😔', color: 'bg-blue-100' },
  { value: 'productivo', label: 'Día productivo', icon: '💼', color: 'bg-green-100' },
  { value: 'estresante', label: 'Día estresante', icon: '😓', color: 'bg-red-100' },
  { value: 'gratitud', label: 'Día de gratitud', icon: '🙏', color: 'bg-purple-100' },
  { value: 'caotico', label: 'Día caótico', icon: '🌀', color: 'bg-orange-100' },
  { value: 'relajante', label: 'Día relajante', icon: '🧘', color: 'bg-teal-100' },
  { value: 'emocionante', label: 'Día emocionante', icon: '🎉', color: 'bg-pink-100' },
  { value: 'reflexion', label: 'Día de reflexión', icon: '🤔', color: 'bg-indigo-100' },
  { value: 'vacio', label: 'Día vacío', icon: '😶', color: 'bg-gray-100' },
];

const DiaryEntryCard: React.FC<DiaryEntryCardProps> = ({ entry, date, setDayEntries }) => {
  const [expandedEntryId, setExpandedEntryId] = useState<string | number | null>(null);

  const handleToggleEntryExpand = () => {
    if (expandedEntryId === entry.id) {
      setExpandedEntryId(null);
    } else {
      setExpandedEntryId(entry.id);
    }
  };

  const handleExportEntryPDF = () => {
    const doc = new jsPDF();
    const pageHeight = doc.internal.pageSize.height;
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;
    let y = margin;

    doc.setFont('helvetica', 'normal');

    if (entry.title) {
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(entry.title, margin, y);
      y += 10;
    }

    doc.setFontSize(11);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100);
    doc.text(
      `Fecha: ${new Date(date).toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}`,
      margin,
      y
    );
    y += 5;
    doc.text(
      `Emoción: ${emotionOptions.find((opt) => opt.value === entry.emotion)?.label || 'Sin emoción'}`,
      margin,
      y
    );
    y += 10;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0);
    const contentLines = doc.splitTextToSize(entry.content, pageWidth - margin * 2);
    if (y + contentLines.length * 6 > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(contentLines, margin, y);
    y += contentLines.length * 6 + 10;

    if (entry.conversations && entry.conversations.length > 0) {
      if (y + 10 > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Conversación con la IA:', margin, y);
      y += 8;

      doc.setFontSize(11);
      entry.conversations.forEach((conv) => {
        const prefix = conv.role === 'user' ? 'Tú: ' : 'Asistente: ';
        const message = `${prefix}${conv.content}`;
        const messageLines = doc.splitTextToSize(
          message,
          pageWidth - margin * 2 - (conv.role === 'user' ? 10 : 0)
        );

        if (y + messageLines.length * 5 > pageHeight - margin) {
          doc.addPage();
          y = margin;
        }

        doc.setFont('helvetica', conv.role === 'user' ? 'italic' : 'normal');
        doc.setTextColor(conv.role === 'user' ? 80 : 0);
        doc.text(messageLines, conv.role === 'user' ? margin + 5 : margin, y);
        y += messageLines.length * 5 + 4;
      });
    }

    doc.save(`diario-entrada-${entry.id}-${date}.pdf`);
    toast.success('Entrada exportada a PDF');
  };

  const isExpanded = expandedEntryId === entry.id;
  const emotion = emotionOptions.find((opt) => opt.value === entry.emotion);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden mb-4"
    >
      <div
        className="p-4 flex justify-between items-center cursor-pointer hover:bg-blue-50/20 transition-colors"
        onClick={handleToggleEntryExpand}
      >
        {/* Date and title section */}
        <div className="flex items-center gap-3">
          <div className="text-center min-w-16">
            <p className="text-xs text-gray-500 font-medium">
              {new Date(date).toLocaleDateString('es-ES', { month: 'short' })}
            </p>
            <p className="text-xl font-light text-blue-700">
              {new Date(date).getDate()}
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-medium text-gray-800">
              {entry.title || `Entrada sin título`}
            </h3>
            
            {/* Content preview */}
            {entry.content && !entry.is_empty && (
              <p className="text-sm text-gray-500 line-clamp-1 mt-1">
                {entry.content.substring(0, 80)}
                {entry.content.length > 80 ? '...' : ''}
              </p>
            )}
            
            {entry.is_empty && (
              <p className="text-xs text-gray-500 italic mt-1">
                Entrada pendiente
              </p>
            )}
          </div>
        </div>
        
        {/* Emotion badge and controls */}
        <div className="flex items-center gap-3">
          {emotion && (
            <div 
              className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-md ${emotion.color} text-gray-700`}
              title={emotion.label}
            >
              <span>{emotion.icon}</span>
              <span className="text-xs font-medium">{emotion.label.replace('Día ', '')}</span>
            </div>
          )}
          
          <div className="flex items-center">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleExportEntryPDF();
              }}
              className="p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
              title="Exportar entrada a PDF"
            >
              <Download className="w-4 h-4" />
            </button>
            <motion.div 
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
              className="p-2 text-gray-500"
            >
              <ChevronDown className="w-4 h-4" />
            </motion.div>
          </div>
        </div>
      </div>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pt-1 pb-4 border-t border-gray-100">
              {/* Emotion badge (mobile) */}
              {emotion && (
                <div className="sm:hidden mb-3">
                  <div 
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${emotion.color} text-gray-700`}
                  >
                    <span>{emotion.icon}</span>
                    <span className="text-xs font-medium">{emotion.label}</span>
                  </div>
                </div>
              )}
              
              {/* Content */}
              <div className="bg-gray-50 rounded p-4 mb-4">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {entry.content || (
                    <span className="italic text-gray-400 flex items-center justify-center p-3">
                      <Calendar className="w-4 h-4 mr-2 opacity-70" />
                      Esta entrada está vacía
                    </span>
                  )}
                </p>
              </div>
              
              {/* Chat section */}
              {!entry.is_empty && (
                <div className="bg-blue-50/30 rounded border border-blue-100/50 p-4">
                  <DiaryChat entry={entry} setDayEntries={setDayEntries} />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default DiaryEntryCard;