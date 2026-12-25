"""Adds the length of every sound to the voice model's output, so clips can be cut exactly."""
import os
WORK=os.environ.get('AUDIO_WORK','/tmp/tts')  # models and work files, see docs/AUDIO.md
import onnx
m=onnx.load(WORK+'/kokoro-multi-lang-v1_1/model.onnx')
m.graph.output.append(onnx.helper.make_tensor_value_info('/Clip_output_0',onnx.TensorProto.FLOAT,None))
onnx.save(m,WORK+'/dur.onnx')
