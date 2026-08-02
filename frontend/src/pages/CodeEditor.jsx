import Editor from "@monaco-editor/react";

const CodeEditor = () => {
  return (
    <Editor
      height="70vh"
      width="70vw"
      theme="vs-dark"
      defaultLanguage="javascript"
      defaultValue="// some comment"
    />
  );
};

export default CodeEditor;
