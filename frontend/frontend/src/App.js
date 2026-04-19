import React, { useState } from "react";
import UploadForm from "./components/Uploadform";
import Result from "./components/Result";

function App() {
  const [result, setResult] = useState(null);

  return (
    <div>
      <h1>FAILSAFE Dashboard</h1>

      <UploadForm setResult={setResult} />
      <Result data={result} />
    </div>
  );
}

export default App;
