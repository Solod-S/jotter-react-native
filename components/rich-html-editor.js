import { useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from '@expo/dom-webview';

import { colors, radius, spacing, typography } from '../constants/theme';
import { normalizeEditorHtml } from '../lib/utils/editor-html';
import { Button } from './button';
import { TextField } from './text-field';

const toolbarItems = [
  ['bold', 'B'],
  ['italic', '/'],
  ['heading', 'H2'],
  ['quote', '"'],
  ['bullet', '•'],
  ['ordered', '1.'],
  ['link', 'Link'],
  ['clear', 'Clear'],
];

function editorDocument(initialHtml) {
  const serializedHtml = JSON.stringify(normalizeEditorHtml(initialHtml));
  const palette = {
    text: colors.text,
    muted: colors.textMuted,
    border: colors.border,
    background: colors.background,
    primary: colors.primary,
  };

  return `<!doctype html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        background: ${palette.background};
        color: ${palette.text};
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        -webkit-text-size-adjust: 100%;
      }
      body {
        overflow: hidden;
      }
      #editor {
        min-height: 260px;
        outline: none;
        padding: 22px 0 28px;
        font-size: 21px;
        line-height: 1.48;
        word-break: break-word;
      }
      #editor:empty:before {
        content: attr(data-placeholder);
        color: ${palette.muted};
      }
      p {
        margin: 0 0 18px;
      }
      h2 {
        margin: 4px 0 18px;
        font-size: 28px;
        line-height: 1.22;
      }
      blockquote {
        margin: 0 0 18px;
        padding-left: 14px;
        border-left: 3px solid ${palette.border};
        color: ${palette.muted};
      }
      ul, ol {
        margin: 0 0 18px;
        padding-left: 28px;
      }
      li {
        margin-bottom: 8px;
      }
      a {
        color: ${palette.primary};
      }
      strong {
        font-weight: 800;
      }
    </style>
  </head>
  <body>
    <div id="editor" contenteditable="true" data-placeholder="Start writing..."></div>
    <script>
      (function () {
        var editor = document.getElementById('editor');
        var savedRange = null;
        editor.innerHTML = ${serializedHtml};

        function post(type, payload) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: type, payload: payload || {} }));
        }

        function saveSelection() {
          var selection = window.getSelection();
          if (selection && selection.rangeCount > 0) {
            savedRange = selection.getRangeAt(0).cloneRange();
            post('selection', { selectedText: selection.toString() });
          }
        }

        function restoreSelection() {
          if (!savedRange) return;
          var selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(savedRange);
        }

        function activeState() {
          var block = '';
          try {
            block = String(document.queryCommandValue('formatBlock') || '').toLowerCase();
          } catch (error) {}
          return {
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            bullet: document.queryCommandState('insertUnorderedList'),
            ordered: document.queryCommandState('insertOrderedList'),
            heading: block.indexOf('h2') !== -1,
            quote: block.indexOf('blockquote') !== -1
          };
        }

        function height() {
          return Math.max(300, editor.scrollHeight + 56, document.body.scrollHeight);
        }

        function postChange() {
          saveSelection();
          post('change', {
            html: editor.innerHTML,
            height: height(),
            active: activeState()
          });
        }

        function insertLink(href) {
          restoreSelection();
          var selection = window.getSelection();
          if (!selection || selection.rangeCount === 0 || selection.toString().length === 0) {
            var anchor = document.createElement('a');
            anchor.href = href;
            anchor.textContent = href;
            var range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : document.createRange();
            if (!selection || selection.rangeCount === 0) {
              range.selectNodeContents(editor);
              range.collapse(false);
              selection = window.getSelection();
            }
            range.deleteContents();
            range.insertNode(anchor);
            range.setStartAfter(anchor);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
          } else {
            document.execCommand('createLink', false, href);
          }
        }

        window.JotterEditor = {
          run: function (command, payload) {
            editor.focus();
            restoreSelection();
            if (command === 'heading') document.execCommand('formatBlock', false, '<h2>');
            if (command === 'quote') document.execCommand('formatBlock', false, '<blockquote>');
            if (command === 'bullet') document.execCommand('insertUnorderedList', false, null);
            if (command === 'ordered') document.execCommand('insertOrderedList', false, null);
            if (command === 'bold') document.execCommand('bold', false, null);
            if (command === 'italic') document.execCommand('italic', false, null);
            if (command === 'clear') {
              document.execCommand('removeFormat', false, null);
              document.execCommand('unlink', false, null);
              document.execCommand('formatBlock', false, '<p>');
            }
            if (command === 'link' && payload && payload.href) insertLink(payload.href);
            postChange();
          }
        };

        editor.addEventListener('input', postChange);
        editor.addEventListener('keyup', postChange);
        editor.addEventListener('mouseup', postChange);
        document.addEventListener('selectionchange', saveSelection);
        window.addEventListener('resize', postChange);
        setTimeout(function () {
          post('ready', { height: height(), active: activeState() });
          postChange();
        }, 50);
      })();
    </script>
  </body>
</html>`;
}

export function RichHtmlEditor({ value, onChange }) {
  const webViewRef = useRef(null);
  const initialValueRef = useRef(value);
  const [height, setHeight] = useState(320);
  const [active, setActive] = useState({});
  const [linkVisible, setLinkVisible] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const source = useMemo(() => ({ html: editorDocument(initialValueRef.current) }), []);

  function runCommand(command, payload = null) {
    if (command === 'link') {
      setLinkVisible(true);
      return;
    }

    webViewRef.current?.injectJavaScript(
      `window.JotterEditor.run(${JSON.stringify(command)}, ${JSON.stringify(payload)}); true;`,
    );
  }

  function insertLink() {
    const href = linkUrl.trim();
    if (!href) return;
    webViewRef.current?.injectJavaScript(
      `window.JotterEditor.run('link', ${JSON.stringify({ href })}); true;`,
    );
    setLinkUrl('');
    setLinkVisible(false);
  }

  function handleMessage(event) {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      if (message.type === 'change') {
        setHeight(message.payload.height || 320);
        setActive(message.payload.active || {});
        onChange(normalizeEditorHtml(message.payload.html || ''));
      }
      if (message.type === 'ready') {
        setHeight(message.payload.height || 320);
        setActive(message.payload.active || {});
      }
    } catch {
      // Ignore malformed messages from the embedded document.
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.toolbar}>
        {toolbarItems.map(([command, label]) => (
          <Pressable
            key={command}
            accessibilityRole="button"
            onPress={() => runCommand(command)}
            style={({ pressed }) => [
              styles.toolButton,
              active[command] && styles.toolButtonActive,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.toolText, active[command] && styles.toolTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.editorFrame}>
        <WebView
          ref={webViewRef}
          originWhitelist={['*']}
          source={source}
          onMessage={handleMessage}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
          style={[styles.webView, { height }]}
        />
      </View>

      <Modal
        visible={linkVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setLinkVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add link</Text>
            <TextField
              value={linkUrl}
              onChangeText={setLinkUrl}
              placeholder="https://example.com"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            <View style={styles.modalActions}>
              <Button title="Cancel" variant="secondary" onPress={() => setLinkVisible(false)} style={styles.modalButton} />
              <Button title="Apply" onPress={insertLink} disabled={!linkUrl.trim()} style={styles.modalButton} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  toolbar: {
    minHeight: 62,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  toolButton: {
    minHeight: 42,
    minWidth: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  toolButtonActive: {
    backgroundColor: colors.primarySoft,
  },
  toolText: {
    color: colors.textMuted,
    fontSize: typography.body,
    fontWeight: '800',
  },
  toolTextActive: {
    color: colors.primary,
  },
  editorFrame: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  webView: {
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.72,
  },
  modalBackdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(24, 32, 47, 0.28)',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  modalTitle: {
    color: colors.text,
    fontSize: typography.subtitle,
    fontWeight: '800',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  modalButton: {
    flex: 1,
  },
});
