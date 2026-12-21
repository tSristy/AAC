'use client';
// Word-processor style editor for blog posts, news and job descriptions.
// Output is HTML; the API cleans it before saving.
import { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import Youtube from '@tiptap/extension-youtube';
import { Box, CircularProgress, Divider, FormHelperText, IconButton, Tooltip, Typography } from '@mui/material';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import LinkIcon from '@mui/icons-material/Link';
import LinkOffIcon from '@mui/icons-material/LinkOff';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import YouTubeIcon from '@mui/icons-material/YouTube';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import HorizontalRuleIcon from '@mui/icons-material/HorizontalRule';
import { api } from '../../api';
import { A } from '../AdminShell';
import { richTextSx } from '@/components/ui/ArticleView';

// Shift+Enter inserts a <br> inside the SAME paragraph, so the lines below it
// share one block and any heading/paragraph change hits all of them.
// Split the paragraph at each line break first, so only the chosen line changes.
const splitLineBreaks = () => ({ tr, state }) => {
    const { $from } = state.selection;
    let depth = $from.depth;
    while (depth > 0 && !$from.node(depth).isTextblock) depth -= 1;
    if (depth === 0) return false;
    const block = $from.node(depth);
    const start = $from.start(depth);
    const breaks = [];
    block.forEach((child, offset) => { if (child.type.name === 'hardBreak') breaks.push(start + offset); });
    for (let i = breaks.length - 1; i >= 0; i -= 1) {
        tr.delete(breaks[i], breaks[i] + 1);
        tr.split(breaks[i]);
    }
    return true;
};

function Btn({ title, onClick, active, disabled, children }) {
    return (
        <Tooltip title={title}>
            <span>
                <IconButton
                    size="small"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={onClick}
                    disabled={disabled}
                    aria-label={title}
                    aria-pressed={active || undefined}
                    sx={{ borderRadius: '8px', color: active ? A.primary : '#3d4843', bgcolor: active ? 'rgba(24,123,61,0.1)' : 'transparent' }}
                >
                    {children}
                </IconButton>
            </span>
        </Tooltip>
    );
}

function TextBtn({ title, onClick, active, label }) {
    return (
        <Tooltip title={title}>
            <Box
                component="button"
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={onClick}
                aria-pressed={active || undefined}
                sx={{ all: 'unset', cursor: 'pointer', px: 1, height: 30, display: 'inline-flex', alignItems: 'center', borderRadius: '8px', fontWeight: 600, fontSize: '0.85rem', color: active ? A.primary : '#3d4843', bgcolor: active ? 'rgba(24,123,61,0.1)' : 'transparent', '&:hover': { bgcolor: 'rgba(0,0,0,0.05)' } }}
            >
                {label}
            </Box>
        </Tooltip>
    );
}

export default function RichTextEditor({ label, value, onChange, help, error, placeholder = 'Start writing…' }) {
    const fileRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');

    const editor = useEditor({
        immediatelyRender: false,
        extensions: [
            StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer' } } }),
            Image.configure({ inline: false }),
            Placeholder.configure({ placeholder }),
            TextAlign.configure({ types: ['heading', 'paragraph'], alignments: ['left', 'center', 'right'] }),
            Youtube.configure({ nocookie: true, width: 640, height: 360 }),
        ],
        content: value || '',
        onUpdate: ({ editor: ed }) => onChange(ed.isEmpty ? '' : ed.getHTML()),
        editorProps: { attributes: { 'aria-label': label || 'Editor' } },
    });

    if (!editor) {
        return <Box sx={{ height: 260, border: `1px solid ${A.border}`, borderRadius: '12px' }} />;
    }

    const setLink = () => {
        const prev = editor.getAttributes('link').href || '';
         
        const url = window.prompt('Link address (https://… or /page)', prev);
        if (url === null) return;
        if (!url) editor.chain().focus().extendMarkRange('link').unsetLink().run();
        else editor.chain().focus().extendMarkRange('link').setLink({ href: url, target: url.startsWith('/') ? null : '_blank' }).run();
    };

    const addYoutube = () => {
         
        const url = window.prompt('YouTube video link');
        if (url) editor.commands.setYoutubeVideo({ src: url });
    };

    const uploadImage = async (file) => {
        if (!file) return;
        setUploading(true);
        setUploadError('');
        try {
            const res = await api.upload(file, { kind: 'image', preset: 'large' });
            editor.chain().focus().setImage({ src: res.url, alt: '' }).run();
        } catch (e) {
            setUploadError(e.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <Box>
            {label && <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, mb: 0.75, color: A.text }}>{label}</Typography>}
            <Box sx={{ border: `1px solid ${error ? '#d32f2f' : A.border}`, borderRadius: '12px', overflow: 'hidden', bgcolor: 'white', '&:focus-within': { borderColor: A.primary, boxShadow: '0 0 0 3px rgba(24,123,61,0.12)' } }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.25, px: 1, py: 0.5, borderBottom: `1px solid ${A.border}`, bgcolor: '#fafbfa', position: 'sticky', top: 0, zIndex: 1 }}>
                    <TextBtn title="Paragraph" label="P" active={editor.isActive('paragraph')} onClick={() => editor.chain().focus().command(splitLineBreaks()).setParagraph().run()} />
                    <TextBtn title="Heading" label="H2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().command(splitLineBreaks()).toggleHeading({ level: 2 }).run()} />
                    <TextBtn title="Sub-heading" label="H3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().command(splitLineBreaks()).toggleHeading({ level: 3 }).run()} />
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                    <Btn title="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}><FormatBoldIcon fontSize="small" /></Btn>
                    <Btn title="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}><FormatItalicIcon fontSize="small" /></Btn>
                    <Btn title="Underline" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}><FormatUnderlinedIcon fontSize="small" /></Btn>
                    <Btn title="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}><StrikethroughSIcon fontSize="small" /></Btn>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                    <Btn title="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}><FormatListBulletedIcon fontSize="small" /></Btn>
                    <Btn title="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}><FormatListNumberedIcon fontSize="small" /></Btn>
                    <Btn title="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}><FormatQuoteIcon fontSize="small" /></Btn>
                    <Btn title="Divider line" onClick={() => editor.chain().focus().setHorizontalRule().run()}><HorizontalRuleIcon fontSize="small" /></Btn>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                    <Btn title="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()}><FormatAlignLeftIcon fontSize="small" /></Btn>
                    <Btn title="Align centre" active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()}><FormatAlignCenterIcon fontSize="small" /></Btn>
                    <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
                    <Btn title="Add link" active={editor.isActive('link')} onClick={setLink}><LinkIcon fontSize="small" /></Btn>
                    <Btn title="Remove link" disabled={!editor.isActive('link')} onClick={() => editor.chain().focus().unsetLink().run()}><LinkOffIcon fontSize="small" /></Btn>
                    <Btn title="Insert image" onClick={() => fileRef.current?.click()} disabled={uploading}>
                        {uploading ? <CircularProgress size={16} /> : <ImageOutlinedIcon fontSize="small" />}
                    </Btn>
                    <Btn title="Insert YouTube video" onClick={addYoutube}><YouTubeIcon fontSize="small" /></Btn>
                    <Box sx={{ flex: 1 }} />
                    <Btn title="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}><UndoIcon fontSize="small" /></Btn>
                    <Btn title="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}><RedoIcon fontSize="small" /></Btn>
                    <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { uploadImage(e.target.files?.[0]); e.target.value = ''; }} />
                </Box>
                <Box
                    sx={{
                        ...richTextSx,
                        fontSize: '1rem',
                        px: 2.5,
                        py: 2,
                        minHeight: 260,
                        maxHeight: 560,
                        overflowY: 'auto',
                        '& .ProseMirror': { outline: 'none', minHeight: 220 },
                        '& .ProseMirror p.is-editor-empty:first-of-type::before': { content: 'attr(data-placeholder)', color: '#9aa39e', float: 'left', height: 0, pointerEvents: 'none' },
                        '& .ProseMirror img.ProseMirror-selectednode': { outline: `3px solid ${A.primary}` },
                    }}
                >
                    <EditorContent editor={editor} />
                </Box>
            </Box>
            {(uploadError || error) && <FormHelperText error>{uploadError || error}</FormHelperText>}
            {help && !error && !uploadError && <FormHelperText>{help}</FormHelperText>}
        </Box>
    );
}
