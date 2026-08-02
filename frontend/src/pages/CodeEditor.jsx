import Editor from '@monaco-editor/react';

const CodeEditor = () => {
  return (
    <Editor height="90vh" theme='vs-dark' defaultLanguage="javascript" defaultValue="// some comment" />
  )
}

export default CodeEditor