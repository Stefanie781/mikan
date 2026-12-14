import Cocoa
import WebKit

final class PetWindow: NSWindow {
    let web = WKWebView()
    var petStyle: String {
        get { UserDefaults.standard.string(forKey: "petStyle") == "pixel" ? "pixel" : "hand" }
        set {
            UserDefaults.standard.set(newValue, forKey: "petStyle")
            web.evaluateJavaScript("setAppearance('\(newValue)')")
        }
    }
    func addHint() {
        let text = !lighting ? "键位高亮已暂停" : CGPreflightListenEventAccess() ? "键位高亮已开启" : "未授权 · 右键开启"
        web.configuration.userContentController.addUserScript(WKUserScript(source:"window.startHint='\(text)';window.initialAppearance='\(petStyle)'", injectionTime:.atDocumentStart, forMainFrameOnly:true))
    }
    var start = NSPoint.zero
    var origin = NSPoint.zero
    var moved = false

    var lighting = !UserDefaults.standard.bool(forKey: "lightingDisabled")
    var testing = false
    var pressed = Set<CGKeyCode>()
    override var canBecomeKey: Bool { testing }
    override func resignKey() {
        super.resignKey()
        if testing { stopTest() }
    }
    func stopTest() {
        testing = false
        pressed.removeAll()
        showKeys([], strike:false, click:false)
        web.evaluateJavaScript("window.tryKeys=false;notice('已退出试键')")
    }
    func startTest() {
        testing = true
        NSApp.activate(ignoringOtherApps: true)
        makeKeyAndOrderFront(nil)
        web.evaluateJavaScript("act('wake');window.tryKeys=true;notice('试键中 · Esc 退出')")
    }
    func requestLighting() {
        lighting = true
        UserDefaults.standard.set(false, forKey:"lightingDisabled")
        if !CGPreflightListenEventAccess() {
            NSApp.activate(ignoringOtherApps: true)
            if !CGRequestListenEventAccess() {
                if let url = URL(string:"x-apple.systempreferences:com.apple.preference.security?Privacy_ListenEvent") {
                    NSWorkspace.shared.open(url)
                }
            }
        }
    }
    override func sendEvent(_ event: NSEvent) {
        let point = NSEvent.mouseLocation
        switch event.type {
        case .keyDown, .keyUp, .flagsChanged:
            guard testing else { super.sendEvent(event); return }
            let code = event.keyCode
            if code == 53 { stopTest(); NSApp.hide(nil); window.orderFrontRegardless(); return }
            guard positions.contains(code) else { return }
            if event.type == .keyUp || (event.type == .flagsChanged && pressed.contains(code)) {
                pressed.remove(code)
            } else { pressed.insert(code) }
            showKeys(pressed, strike:event.type == .keyDown, click:false)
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
            for (name, style) in [("手绘小橘","hand"),("像素小橘","pixel")] {
                let item = menu.addItem(withTitle: name, action: #selector(selectItem(_:)), keyEquivalent: "")
                item.target = self
                item.representedObject = style
                item.state = petStyle == style ? .on : .off
            }
            menu.addItem(.separator())
            let active = lighting && CGPreflightListenEventAccess()
            let status = menu.addItem(withTitle: active ? "键位高亮 · 已开启" : lighting ? "键位高亮 · 缺少输入监控权限" : "键位高亮 · 已暂停", action:nil, keyEquivalent:"")
            status.isEnabled = false
            let option = active ? "关闭跨应用键位高亮" : "开启跨应用键位高亮…"
            for (title, key) in [(option,active ? "off" : "on"),(testing ? "退出试键" : "本机试键（Esc 退出）","test"),("摸摸小橘","pet"),("喂小鱼干","feed"),("玩毛线球","play"),("睡觉 / 叫醒","sleep"),("退出小橘","quit")] {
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
        switch key {
        case "hand", "pixel": petStyle = key
        case "quit": NSApp.terminate(nil)
        case "on": requestLighting()
        case "off":
            lighting = false
            UserDefaults.standard.set(true, forKey:"lightingDisabled")
        case "test":
            if testing { stopTest() } else { startTest() }
        default: interact(key)
        }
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
window.addHint()
web.loadFileURL(URL(string: file.absoluteString + "#desktop")!, allowingReadAccessTo: file.deletingLastPathComponent())
window.orderFrontRegardless()
// Only sample positions represented on the drawing. No Unicode conversion,
// input history, event injection or transmission outside the local WebView.
let positions: [CGKeyCode] = [
    18,19,20,21,23,22,26,28,25,29, // 1–0
    12,13,14,15,17,16,32,34,31,35, // Q–P
    0,1,2,3,5,4,38,40,37,36, // A–L, return
    56,60,6,7,8,9,11,45,46,43,47, // shift, Z–M, punctuation
    59,62,58,61,55,54,49,123,126,125,124,51 // modifiers, space, arrows, delete
]
func showKeys(_ keys: Set<CGKeyCode>, strike: Bool, click: Bool) {
    let ids = keys.sorted().map(String.init).joined(separator: ",")
    web.evaluateJavaScript("pulse(\(strike),\(click),[\(ids)])")
}
struct Activity {
    static func total(_ type: CGEventType) -> UInt32 {
        CGEventSource.counterForEventType(.combinedSessionState, eventType: type)
    }
    let keys = total(.keyDown)
    let clicks = total(.leftMouseDown) &+ total(.rightMouseDown) &+ total(.otherMouseDown)
}
var last = Activity()
var previous = Set<CGKeyCode>()
var permitted = CGPreflightListenEventAccess()
var lastState = window.lighting ? (permitted ? 1 : 0) : -1
var refresh = 0
let sampler = Timer.scheduledTimer(withTimeInterval: 1.0 / 60, repeats: true) { _ in
    let current = Activity()
    let key = current.keys != last.keys
    let click = current.clicks != last.clicks
    last = current
    if window.testing { return }
    refresh += 1
    if refresh >= 60 {
        permitted = CGPreflightListenEventAccess()
        refresh = 0
    }
    let state = window.lighting ? (permitted ? 1 : 0) : -1
    if state != lastState {
        lastState = state
        previous.removeAll()
        web.evaluateJavaScript("syncLighting(\(state))")
    }
    let now = state == 1 ? Set(positions.filter {
        CGEventSource.keyState(.combinedSessionState, key: $0)
    }) : []
    if key || click || now != previous {
        previous = now
        showKeys(now, strike: key, click: click)
    }
}
sampler.tolerance = 0.002
app.run()
