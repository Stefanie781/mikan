import Cocoa
import WebKit

final class PetWindow: NSWindow {
    let web = WKWebView()
    var start = NSPoint.zero
    var origin = NSPoint.zero
    var moved = false

    override func sendEvent(_ event: NSEvent) {
        let point = NSEvent.mouseLocation
        switch event.type {
        case .leftMouseDown:
            start = point
            origin = frame.origin
            moved = false
        case .leftMouseDragged:
            let dx = point.x - start.x, dy = point.y - start.y
            if hypot(dx, dy) > 3 { moved = true }
            if moved {
                var next = frame
                next.origin = NSPoint(x: origin.x + dx, y: origin.y + dy)
                let screen = NSScreen.screens.first { $0.frame.contains(point) }
                setFrameOrigin(constrainFrameRect(next, to: screen).origin)
            }
        case .leftMouseUp:
            if !moved { interact("pet") }
        case .rightMouseDown:
            let menu = NSMenu()
            for (title, key) in [("摸摸小橘","pet"),("喂小鱼干","feed"),("玩毛线球","play"),("睡觉 / 叫醒","sleep"),("退出小橘","quit")] {
                let item = menu.addItem(withTitle: title, action: #selector(selectItem(_:)), keyEquivalent: "")
                item.target = self
                item.representedObject = key
            }
            NSMenu.popUpContextMenu(menu, with: event, for: web)
        default: super.sendEvent(event)
        }
    }
    @objc func selectItem(_ item: NSMenuItem) {
        guard let key = item.representedObject as? String else { return }
        if key == "quit" { NSApp.terminate(nil) } else { interact(key) }
    }
    func interact(_ key: String) {
        web.evaluateJavaScript("act('\(key)')")
    }
}

let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let area = NSScreen.main!.visibleFrame
let window = PetWindow(contentRect: NSRect(x: area.maxX-240, y: area.minY+24, width: 210, height: 210),
                       styleMask: [.borderless], backing: .buffered, defer: false)
window.isOpaque = false
window.backgroundColor = .clear
window.hasShadow = false
window.level = .floating
window.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
window.setFrameAutosaveName("MikanPosition")
let web = window.web
web.setValue(false, forKey: "drawsBackground")
web.underPageBackgroundColor = .clear
window.contentView = web
let file = Bundle.main.resourceURL!.appendingPathComponent("docs/index.html")
web.loadFileURL(URL(string: file.absoluteString + "#desktop")!, allowingReadAccessTo: file.deletingLastPathComponent())
window.orderFrontRegardless()
// Sample only system-wide aggregate counts. No event tap or input payload.
struct Activity {
    static func total(_ type: CGEventType) -> UInt32 {
        CGEventSource.counterForEventType(.combinedSessionState, eventType: type)
    }
    let keys = total(.keyDown)
    let clicks = total(.leftMouseDown) &+ total(.rightMouseDown) &+ total(.otherMouseDown)
}
var last = Activity()
let sampler = Timer.scheduledTimer(withTimeInterval: 1.0 / 30, repeats: true) { _ in
    let current = Activity()
    let key = current.keys != last.keys
    let click = current.clicks != last.clicks
    last = current
    if key || click {
        web.evaluateJavaScript("pulse(\(key),\(click))")
    }
}
sampler.tolerance = 0.005
app.run()
