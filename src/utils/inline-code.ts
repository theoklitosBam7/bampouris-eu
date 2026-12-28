const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// Lesson data marks code with backticks, as Markdown does.
export const renderInlineCode = (text: string) =>
  escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>");
