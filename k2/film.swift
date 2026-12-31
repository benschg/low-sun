// Makes a film (H.264, no sound) of pictures: swift k2/film.swift <folder with f0000.jpg ...> <out.mp4> [bits a second] [pictures a second] [a whole picture every so many: few, where the page goes to and fro in it]
import AVFoundation
import AppKit
let a=CommandLine.arguments,dir=a[1],goal=URL(fileURLWithPath:a[2]),out=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString+".mp4"),bits=a.count>3 ? Int(a[3])! : 4_000_000,fps=a.count>4 ? Int32(a[4])! : 30
let files=try FileManager.default.contentsOfDirectory(atPath:dir).filter{$0.hasPrefix("f")&&$0.hasSuffix(".jpg")}.sorted()
func picture(_ f:String)->CGImage{let s=CGImageSourceCreateWithURL(URL(fileURLWithPath:dir+"/"+f) as CFURL,nil)!;return CGImageSourceCreateImageAtIndex(s,0,nil)!}
let first=picture(files[0]),w=first.width,h=first.height
let writer=try AVAssetWriter(outputURL:out,fileType:.mp4);writer.shouldOptimizeForNetworkUse=true
let input=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:w,AVVideoHeightKey:h,AVVideoColorPropertiesKey:[AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2],AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:bits,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoMaxKeyFrameIntervalKey:a.count>5 ? Int(a[5])! : 60,AVVideoAllowFrameReorderingKey:false]])
input.expectsMediaDataInRealTime=false
let put=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:input,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:w,kCVPixelBufferHeightKey as String:h])
writer.add(input);writer.startWriting();writer.startSession(atSourceTime:.zero)
let space=CGColorSpace(name:CGColorSpace.sRGB)!
for(i,f)in files.enumerated(){autoreleasepool{while !input.isReadyForMoreMediaData{usleep(2000)}
  var b:CVPixelBuffer?;CVPixelBufferPoolCreatePixelBuffer(nil,put.pixelBufferPool!,&b);CVPixelBufferLockBaseAddress(b!,[])
  let c=CGContext(data:CVPixelBufferGetBaseAddress(b!),width:w,height:h,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(b!),space:space,bitmapInfo:CGImageAlphaInfo.premultipliedFirst.rawValue|CGBitmapInfo.byteOrder32Little.rawValue)!
  c.draw(picture(f),in:CGRect(x:0,y:0,width:w,height:h));CVPixelBufferUnlockBaseAddress(b!,[]);put.append(b!,withPresentationTime:CMTime(value:CMTimeValue(i),timescale:fps))}}
input.markAsFinished();let done=DispatchSemaphore(value:0);writer.finishWriting{done.signal()};done.wait()
try? FileManager.default.removeItem(at:goal);try FileManager.default.moveItem(at:out,to:goal)   // the writer leaves files of its own beside the film: not in site/
print(files.count,"pictures",w,"x",h,writer.status == .completed ? "done":"failed: \(String(describing:writer.error))")
