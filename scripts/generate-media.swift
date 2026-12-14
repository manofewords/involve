// Generates small local mock media for the datatable (images, videos, posters, PDF).
// Run on macOS: swift scripts/generate-media.swift public/media
// Uses the AVAssetWriter API that macOS 27 deprecates, on purpose: its replacement only exists on
// macOS 27, and this way the script also runs on older Macs.
import AVFoundation
import CoreGraphics
import CoreText
import Foundation
import ImageIO
import UniformTypeIdentifiers

let out = URL(fileURLWithPath: CommandLine.arguments[1])
let cs = CGColorSpace(name: CGColorSpace.sRGB)!

func color(_ hex: UInt32, _ a: CGFloat = 1) -> CGColor {
  CGColor(srgbRed: CGFloat((hex >> 16) & 0xff) / 255, green: CGFloat((hex >> 8) & 0xff) / 255,
          blue: CGFloat(hex & 0xff) / 255, alpha: a)
}

func context(_ w: Int, _ h: Int) -> CGContext {
  CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: cs,
            bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
}

func gradient(_ ctx: CGContext, _ top: UInt32, _ bottom: UInt32, _ h: Int) {
  let g = CGGradient(colorsSpace: cs, colors: [color(top), color(bottom)] as CFArray, locations: [0, 1])!
  ctx.drawLinearGradient(g, start: CGPoint(x: 0, y: h), end: .zero, options: [])
}

func mountains(_ ctx: CGContext, _ w: CGFloat, _ base: CGFloat, _ peaks: [CGFloat], _ c: CGColor) {
  ctx.setFillColor(c)
  ctx.move(to: CGPoint(x: 0, y: 0))
  ctx.addLine(to: CGPoint(x: 0, y: base))
  let step = w / CGFloat(peaks.count - 1)
  for (i, p) in peaks.enumerated() { ctx.addLine(to: CGPoint(x: CGFloat(i) * step, y: base + p)) }
  ctx.addLine(to: CGPoint(x: w, y: 0))
  ctx.fillPath()
}

// Scene drawers, scaled to any size. t = animation time in seconds.
typealias Scene = (CGContext, CGFloat, CGFloat, Double) -> Void

let scenes: [String: Scene] = [
  "alpine-lake": { ctx, w, h, _ in
    gradient(ctx, 0x7FB8E6, 0xE8F1F8, Int(h))
    mountains(ctx, w, h * 0.45, [0, 0.3, 0.12, 0.38, 0.1, 0.25, 0].map { $0 * h }, color(0x6C7A89))
    mountains(ctx, w, h * 0.35, [0.05, 0.15, 0.02, 0.2, 0.08, 0].map { $0 * h }, color(0x3E5641))
    ctx.setFillColor(color(0x2F6F8F)); ctx.fill(CGRect(x: 0, y: 0, width: w, height: h * 0.3))
  },
  "sunset": { ctx, w, h, _ in
    gradient(ctx, 0x2B1E4A, 0xF29E4C, Int(h))
    ctx.setFillColor(color(0xFFD166)); ctx.fillEllipse(in: CGRect(x: w * 0.4, y: h * 0.18, width: w * 0.2, height: w * 0.2))
    ctx.setFillColor(color(0x1B1B2F)); ctx.fill(CGRect(x: 0, y: 0, width: w, height: h * 0.28))
  },
  "city-night": { ctx, w, h, _ in
    gradient(ctx, 0x0B132B, 0x1C2541, Int(h))
    var x: CGFloat = 0; var i = 0
    while x < w {
      let bw = w * (0.06 + CGFloat(i % 3) * 0.02), bh = h * (0.25 + CGFloat((i * 7) % 5) * 0.09)
      ctx.setFillColor(color(0x3A506B)); ctx.fill(CGRect(x: x, y: 0, width: bw - 4, height: bh))
      ctx.setFillColor(color(0xFFE066, 0.8))
      var wy = h * 0.03
      while wy < bh - h * 0.04 { ctx.fill(CGRect(x: x + bw * 0.25, y: wy, width: bw * 0.2, height: h * 0.02)); wy += h * 0.06 }
      x += bw; i += 1
    }
  },
  "forest": { ctx, w, h, _ in
    gradient(ctx, 0xA8DADC, 0xF1FAEE, Int(h))
    for i in 0..<9 {
      let cx = w * (0.05 + CGFloat(i) * 0.115), th = h * (0.45 + CGFloat(i % 3) * 0.12)
      ctx.setFillColor(color(i % 2 == 0 ? 0x2D6A4F : 0x40916C))
      ctx.move(to: CGPoint(x: cx - w * 0.07, y: h * 0.1)); ctx.addLine(to: CGPoint(x: cx, y: h * 0.1 + th))
      ctx.addLine(to: CGPoint(x: cx + w * 0.07, y: h * 0.1)); ctx.fillPath()
    }
    ctx.setFillColor(color(0x6B705C)); ctx.fill(CGRect(x: 0, y: 0, width: w, height: h * 0.1))
  },
  "orbit": { ctx, w, h, t in
    ctx.setFillColor(color(0x0D1B2A)); ctx.fill(CGRect(x: 0, y: 0, width: w, height: h))
    let c = CGPoint(x: w / 2, y: h / 2), r = min(w, h) * 0.32
    ctx.setStrokeColor(color(0x415A77)); ctx.setLineWidth(2)
    ctx.strokeEllipse(in: CGRect(x: c.x - r, y: c.y - r, width: r * 2, height: r * 2))
    ctx.setFillColor(color(0xFFB703)); ctx.fillEllipse(in: CGRect(x: c.x - r * 0.3, y: c.y - r * 0.3, width: r * 0.6, height: r * 0.6))
    let a = t * 1.2, p = CGPoint(x: c.x + r * CGFloat(cos(a)), y: c.y + r * CGFloat(sin(a)))
    ctx.setFillColor(color(0x8ECAE6)); ctx.fillEllipse(in: CGRect(x: p.x - r * 0.1, y: p.y - r * 0.1, width: r * 0.2, height: r * 0.2))
  },
  "waves": { ctx, w, h, t in
    gradient(ctx, 0x90E0EF, 0xCAF0F8, Int(h))
    for layer in 0..<3 {
      ctx.setFillColor(color([0x0077B6, 0x0096C7, 0x00B4D8][layer], 0.85))
      ctx.move(to: .zero)
      var x: CGFloat = 0
      while x <= w {
        let y = h * (0.45 - CGFloat(layer) * 0.12) + h * 0.05 * CGFloat(sin(Double(x / w) * 6 + t * (1.5 + Double(layer) * 0.5)))
        ctx.addLine(to: CGPoint(x: x, y: y)); x += 4
      }
      ctx.addLine(to: CGPoint(x: w, y: 0)); ctx.fillPath()
    }
  },
]

func writeJPEG(_ image: CGImage, _ name: String) {
  let url = out.appendingPathComponent(name)
  let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dest, image, [kCGImageDestinationLossyCompressionQuality: 0.8] as CFDictionary)
  CGImageDestinationFinalize(dest)
}

func render(_ scene: String, _ w: Int, _ h: Int, _ t: Double = 0) -> CGImage {
  let ctx = context(w, h)
  scenes[scene]!(ctx, CGFloat(w), CGFloat(h), t)
  return ctx.makeImage()!
}

try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

for name in ["alpine-lake", "sunset", "city-night", "forest"] {
  writeJPEG(render(name, 1200, 800), "\(name).jpg")
  writeJPEG(render(name, 240, 160), "\(name)-thumb.jpg")
}

@MainActor
func writeVideo(_ scene: String, seconds: Double) async throws {
  let (w, h, fps) = (640, 360, 24)
  let url = out.appendingPathComponent("\(scene).mp4")
  try? FileManager.default.removeItem(at: url)
  let writer = try AVAssetWriter(outputURL: url, fileType: .mp4)
  let input = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: w, AVVideoHeightKey: h,
    AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 300_000],
  ])
  let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input, sourcePixelBufferAttributes: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: w,
    kCVPixelBufferHeightKey as String: h,
  ])
  writer.add(input)
  writer.startWriting(); writer.startSession(atSourceTime: .zero)
  for f in 0..<Int(seconds * Double(fps)) {
    while !input.isReadyForMoreMediaData { try await Task.sleep(nanoseconds: 1_000_000) }
    var pb: CVPixelBuffer?
    CVPixelBufferPoolCreatePixelBuffer(nil, adaptor.pixelBufferPool!, &pb)
    CVPixelBufferLockBaseAddress(pb!, [])
    let ctx = CGContext(data: CVPixelBufferGetBaseAddress(pb!), width: w, height: h, bitsPerComponent: 8,
                        bytesPerRow: CVPixelBufferGetBytesPerRow(pb!), space: cs,
                        bitmapInfo: CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
    scenes[scene]!(ctx, CGFloat(w), CGFloat(h), Double(f) / Double(fps))
    CVPixelBufferUnlockBaseAddress(pb!, [])
    adaptor.append(pb!, withPresentationTime: CMTime(value: CMTimeValue(f), timescale: CMTimeScale(fps)))
  }
  input.markAsFinished()
  await writer.finishWriting()
  writeJPEG(render(scene, 640, 360, 0.5), "\(scene)-poster.jpg")
}

try await writeVideo("orbit", seconds: 8)
try await writeVideo("waves", seconds: 6)

// A one-page PDF report.
let pdfURL = out.appendingPathComponent("quarterly-report.pdf")
var box = CGRect(x: 0, y: 0, width: 595, height: 842)
let pdf = CGContext(pdfURL as CFURL, mediaBox: &box, nil)!
pdf.beginPDFPage(nil)
let lines = ["Quarterly Report Q3 2026", "", "Uploads: 1,284 (+12%)", "Active users: 342", "Storage used: 48.2 GB"]
for (i, text) in lines.enumerated() {
  let font = CTFontCreateWithName("Helvetica" as CFString, i == 0 ? 22 : 13, nil)
  let line = CTLineCreateWithAttributedString(NSAttributedString(string: text, attributes: [
    NSAttributedString.Key(kCTFontAttributeName as String): font]))
  pdf.textPosition = CGPoint(x: 60, y: 760 - CGFloat(i) * 26)
  CTLineDraw(line, pdf)
}
pdf.endPDFPage(); pdf.closePDF()
print("done")
