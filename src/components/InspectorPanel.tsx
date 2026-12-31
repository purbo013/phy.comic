import React, { useState } from 'react';
import { Copy, FileText, Film, Palette, Ruler, Trash2, Type } from 'lucide-react';
import {
  ComicPage,
  ComicPanel,
  LetteringSFX,
  SelectionTarget,
  ShadowStyle,
  SpeechBalloon,
} from '../types/comic';
import { AnimationTab } from './inspector/AnimationTab';
import { GraphicTab } from './inspector/GraphicTab';
import { miniBtnStyle } from './inspector/InspectorControls';
import { MetricsTab } from './inspector/MetricsTab';
import { PageFilterTab } from './inspector/PageFilterTab';
import { TextTab } from './inspector/TextTab';

interface InspectorPanelProps {
  projectTitle: string;
  page: ComicPage;
  selection: SelectionTarget;
  projectImages: string[];
  onChangeTitle: (title: string) => void;
  onUpdatePage: (updater: (prev: ComicPage) => ComicPage) => void;
  onClearSelection: () => void;
  onDuplicateSelected: () => void;
  onReorderSelected: (dir: 'front' | 'forward' | 'backward' | 'back') => void;
  onSplitPanel: (dir: 'v' | 'h') => void;
}

type InspectorTab = 'graphic' | 'text' | 'metrics' | 'motion' | 'page';

const DEFAULT_SHADOW: ShadowStyle = {
  enabled: true,
  color: '#0f172a',
  offsetX: 3,
  offsetY: 5,
  blur: 4,
  opacity: 28,
};

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  projectTitle,
  page,
  selection,
  projectImages,
  onChangeTitle,
  onUpdatePage,
  onClearSelection,
  onDuplicateSelected,
  onReorderSelected,
  onSplitPanel,
}) => {
  const [tab, setTab] = useState<InspectorTab>('graphic');

  const selectedPanel =
    selection?.type === 'panel'
      ? page.panels.find((p) => p.id === selection.id)
      : undefined;
  const selectedBalloon =
    selection?.type === 'balloon'
      ? page.balloons.find((b) => b.id === selection.id)
      : undefined;
  const selectedSfx =
    selection?.type === 'lettering'
      ? page.letterings.find((s) => s.id === selection.id)
      : undefined;

  const updatePanel = (patch: Partial<ComicPanel>) => {
    if (!selectedPanel) return;
    onUpdatePage((prev) => ({
      ...prev,
      panels: prev.panels.map((p) => (p.id === selectedPanel.id ? { ...p, ...patch } : p)),
    }));
  };

  const updateBalloon = (patch: Partial<SpeechBalloon>) => {
    if (!selectedBalloon) return;
    onUpdatePage((prev) => ({
      ...prev,
      balloons: prev.balloons.map((b) =>
        b.id === selectedBalloon.id ? { ...b, ...patch } : b
      ),
    }));
  };

  const updateSfx = (patch: Partial<LetteringSFX>) => {
    if (!selectedSfx) return;
    onUpdatePage((prev) => ({
      ...prev,
      letterings: prev.letterings.map((s) =>
        s.id === selectedSfx.id ? { ...s, ...patch } : s
      ),
    }));
  };

  const handleDeleteSelected = () => {
    if (!selection) return;
    if (selection.type === 'panel') {
      onUpdatePage((prev) => ({
        ...prev,
        panels: prev.panels.filter((p) => p.id !== selection.id),
      }));
    } else if (selection.type === 'balloon') {
      onUpdatePage((prev) => ({
        ...prev,
        balloons: prev.balloons.filter((b) => b.id !== selection.id),
      }));
    } else if (selection.type === 'lettering') {
      onUpdatePage((prev) => ({
        ...prev,
        letterings: prev.letterings.filter((s) => s.id !== selection.id),
      }));
    }
    onClearSelection();
  };

  const activeShadow: ShadowStyle =
    selectedBalloon?.shadow ??
    selectedPanel?.shadow ??
    selectedSfx?.shadow ??
    DEFAULT_SHADOW;

  const setShadow = (patch: Partial<ShadowStyle>) => {
    const next = { ...activeShadow, ...patch };
    if (selectedBalloon) updateBalloon({ shadow: next, shadowEnabled: next.enabled });
    else if (selectedPanel) updatePanel({ shadow: next });
    else if (selectedSfx) updateSfx({ shadow: next, shadowColor: next.color });
  };

  return (
    <aside
      style={{
        width: 304,
        background: 'var(--bg-panel)',
        borderLeft: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-panel-alt)',
        }}
      >
        {(
          [
            { id: 'graphic', label: 'Graphic', icon: Palette },
            { id: 'text', label: 'Text', icon: Type },
            { id: 'metrics', label: 'Metrics', icon: Ruler },
            { id: 'motion', label: 'Motion', icon: Film },
            { id: 'page', label: 'Foto/Hal', icon: FileText },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
                padding: '9px 4px',
                border: 'none',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                background: active ? 'var(--bg-panel)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: 10.5,
                fontWeight: 600,
              }}
            >
              <Icon size={15} />
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        style={{
          padding: '8px 14px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(0,0,0,0.12)',
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          {selectedPanel
            ? 'Panel Terpilih'
            : selectedBalloon
            ? 'Balon Terpilih'
            : selectedSfx
            ? 'SFX Terpilih'
            : 'Halaman Aktif'}
        </span>
        {selection && (
          <div style={{ display: 'flex', gap: 4 }}>
            <button onClick={onDuplicateSelected} title="Duplikat elemen" style={miniBtnStyle}>
              <Copy size={13} />
            </button>
            <button
              onClick={handleDeleteSelected}
              title="Hapus elemen"
              style={{ ...miniBtnStyle, color: '#fca5a5' }}
            >
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 13,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {tab === 'graphic' && (
          <GraphicTab
            selection={selection}
            selectedPanel={selectedPanel}
            selectedBalloon={selectedBalloon}
            selectedSfx={selectedSfx}
            activeShadow={activeShadow}
            setShadow={setShadow}
            updatePanel={updatePanel}
            updateBalloon={updateBalloon}
            updateSfx={updateSfx}
          />
        )}
        {tab === 'text' && (
          <TextTab
            selectedBalloon={selectedBalloon}
            selectedSfx={selectedSfx}
            updateBalloon={updateBalloon}
            updateSfx={updateSfx}
          />
        )}
        {tab === 'metrics' && (
          <MetricsTab
            selection={selection}
            selectedPanel={selectedPanel}
            selectedBalloon={selectedBalloon}
            selectedSfx={selectedSfx}
            updatePanel={updatePanel}
            updateBalloon={updateBalloon}
            updateSfx={updateSfx}
            onSplitPanel={onSplitPanel}
            onReorderSelected={onReorderSelected}
          />
        )}
        {tab === 'motion' && (
          <AnimationTab
            page={page}
            selection={selection}
            selectedPanel={selectedPanel}
            selectedBalloon={selectedBalloon}
            selectedSfx={selectedSfx}
            onUpdatePage={onUpdatePage}
            updatePanel={updatePanel}
            updateBalloon={updateBalloon}
            updateSfx={updateSfx}
          />
        )}
        {tab === 'page' && (
          <PageFilterTab
            projectTitle={projectTitle}
            page={page}
            selectedPanel={selectedPanel}
            projectImages={projectImages}
            onChangeTitle={onChangeTitle}
            onUpdatePage={onUpdatePage}
            updatePanel={updatePanel}
          />
        )}
      </div>
    </aside>
  );
};
