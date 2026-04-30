import UIKit
import NitroModules

class A11yNitro: HybridA11yNitroSpec {
    public func announce(message: String, queued: Bool) throws -> Void {
        DispatchQueue.main.async {
            if queued {
                let attributed = NSAttributedString(
                    string: message,
                    attributes: [.accessibilitySpeechQueueAnnouncement: true]
                )
                UIAccessibility.post(notification: .announcement, argument: attributed)
            } else {
                UIAccessibility.post(notification: .announcement, argument: message)
            }
        }
    }

    public func disableOptimisticState() throws -> Void {
        RNA11yNitroConfig.optimisticStateEnabled = false
    }

    public func enableOptimisticState() throws -> Void {
        RNA11yNitroConfig.optimisticStateEnabled = true
    }

    public func addVoiceOverStatusListener(callback: @escaping (_ isEnabled: Bool) -> Void) throws -> () -> Void {
        let observer = NotificationCenter.default.addObserver(
            forName: UIAccessibility.voiceOverStatusDidChangeNotification,
            object: nil,
            queue: .main
        ) { _ in
            callback(UIAccessibility.isVoiceOverRunning)
        }
        return {
            NotificationCenter.default.removeObserver(observer)
        }
    }
}
