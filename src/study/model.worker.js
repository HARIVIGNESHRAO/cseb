// Optional runtime exists only in the disposable local review build.
self.onmessage = async ({ data: { question, excerpt } }) => {
  try {
    const { pipeline, env } = await import(/* webpackIgnore: true */ '/study/runtime/transformers.min.js');
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.wasmPaths = self.location.origin + '/study/runtime/';
    const qa = await pipeline('question-answering', 'Xenova/distilbert-base-cased-distilled-squad', {
      revision: 'bdbb0a5e9c617c3c7ea9f3cbaf2be3ad871bcd7d',
      dtype: 'q8', device: 'wasm',
      progress_callback: event => {
        if (event.status === 'progress' && event.file.endsWith('.onnx')) {
          self.postMessage({ progress: Math.round(event.progress) });
        }
      },
    });
    const result = await qa(question, excerpt);
    const answer = result.score >= 0.5 && result.answer && excerpt.includes(result.answer) ? result.answer : null;
    self.postMessage({ answer });
  } catch {
    self.postMessage({ answer: null });
  }
};
