#import <ApplicationServices/ApplicationServices.h>
#import <AppKit/AppKit.h>
#import <stdint.h>
#import <string.h>
#import <objc/runtime.h>

static NSMutableArray<NSString *> *BongkarQueue = nil;
static NSTimer *BongkarWakeTimer = nil;
static BOOL BongkarInstalled = NO;
static BOOL BongkarPrevWantsLayer = NO;
static CGFloat BongkarPrevBorderWidth = 0;
static CGColorRef BongkarPrevBorderColor = NULL;

static void BongkarPostWakeEvent(void);
static void BongkarStartWakeTimer(void);

static NSString *BongkarPendingPath(void) {
    return @"/tmp/zipperb-pending.txt";
}

static void BongkarWritePending(void) {
    if (BongkarQueue == nil || BongkarQueue.count == 0) return;
    NSString *joined = [BongkarQueue componentsJoinedByString:@"\n"];
    [joined writeToFile:BongkarPendingPath() atomically:YES encoding:NSUTF8StringEncoding error:nil];
}

static void BongkarEnsureQueue(void) {
    if (!BongkarQueue) BongkarQueue = [NSMutableArray array];
}

static void BongkarHighlight(NSView *view, BOOL on) {
    if (on) {
        BongkarPrevWantsLayer = view.wantsLayer;
        view.wantsLayer = YES;
        if (view.layer) {
            BongkarPrevBorderWidth = view.layer.borderWidth;
            BongkarPrevBorderColor = CGColorRetain(view.layer.borderColor);
            view.layer.borderWidth = 3.0;
            view.layer.borderColor = [[NSColor systemRedColor] CGColor];
        }
    } else {
        if (view.layer) {
            view.layer.borderWidth = BongkarPrevBorderWidth;
            view.layer.borderColor = BongkarPrevBorderColor;
        }
        if (BongkarPrevBorderColor) {
            CGColorRelease(BongkarPrevBorderColor);
            BongkarPrevBorderColor = NULL;
        }
        view.wantsLayer = BongkarPrevWantsLayer;
    }
}

static NSWindow *BongkarTargetWindow = nil;

static BOOL BongkarIsTarget(NSView *view) {
    if (BongkarTargetWindow != nil) {
        return view.window == BongkarTargetWindow && view == view.window.contentView;
    }
    return view.window != nil &&
           ![view.window isKindOfClass:[NSPanel class]] &&
           view == view.window.contentView;
}



static BOOL BongkarDelegatePatched = NO;

static void BongkarOpenFilesIMP(id self, SEL _cmd, id sender, NSArray<NSString *> *filenames) {
    (void)self; (void)_cmd; (void)sender;
    BongkarEnsureQueue();
    for (NSString *path in filenames) {
        if (path.length > 0) [BongkarQueue addObject:path];
    }
    BongkarWritePending();
    BongkarPostWakeEvent();
}

static void BongkarOpenURLsIMP(id self, SEL _cmd, id sender, NSArray<NSURL *> *urls) {
    (void)self; (void)_cmd; (void)sender;
    BongkarEnsureQueue();
    for (NSURL *url in urls) {
        if (url.isFileURL) [BongkarQueue addObject:url.path];
    }
    BongkarWritePending();
    BongkarPostWakeEvent();
}

static void BongkarPatchDelegate(void) {
    if (BongkarDelegatePatched) return;
    id delegate = [NSApp delegate];
    if (delegate == nil) return;
    Class dyn = objc_allocateClassPair(object_getClass(delegate), "BongkarDelegate", 0);
    if (dyn == nil) { return; }
    class_addMethod(dyn, @selector(application:openFiles:), (IMP)BongkarOpenFilesIMP, "v@:@");
    class_addMethod(dyn, @selector(application:openURLs:), (IMP)BongkarOpenURLsIMP, "v@:@");
    objc_registerClassPair(dyn);
    object_setClass(delegate, dyn);
    BongkarDelegatePatched = YES;
}

@interface BongkarOpenHandler : NSObject
@end

@implementation BongkarOpenHandler

- (void)BongkarQueuePathsFromList:(NSAppleEventDescriptor *)list {
    if (list == nil) return;
    BongkarEnsureQueue();
    for (NSInteger i = 1; i <= list.numberOfItems; i++) {
        NSAppleEventDescriptor *item = [list descriptorAtIndex:i];
        NSAppleEventDescriptor *urlDesc = [item coerceToDescriptorType:typeFileURL];
        NSString *path = urlDesc.stringValue ?: item.stringValue;
        if (path.length > 0) [BongkarQueue addObject:path];
    }
}

- (void)handleOpenDocumentsEvent:(NSAppleEventDescriptor *)event withReplyEvent:(NSAppleEventDescriptor *)reply {
    (void)reply;
    [[NSString stringWithFormat:@"odoc received: %@\n", event] writeToFile:@"/tmp/bongkar-odoc.log" atomically:YES encoding:NSUTF8StringEncoding error:nil];
    [self BongkarQueuePathsFromList:[event descriptorForKeyword:keyDirectObject]];
    BongkarWritePending();
    BongkarPostWakeEvent();
}

- (void)handleOpenURLsEvent:(NSAppleEventDescriptor *)event withReplyEvent:(NSAppleEventDescriptor *)reply {
    (void)reply;
    [self BongkarQueuePathsFromList:[event descriptorForKeyword:keyDirectObject]];
    BongkarWritePending();
    BongkarPostWakeEvent();
}

- (void)BongkarWakeTick:(NSTimer *)timer {
    static int ticks = 0;
    BongkarPostWakeEvent();
    ticks++;
    if (BongkarQueue.count == 0 || ticks > 50) {
        [timer invalidate];
        BongkarWakeTimer = nil;
        ticks = 0;
    }
}

- (void)handleOpenAppEvent:(NSAppleEventDescriptor *)event withReplyEvent:(NSAppleEventDescriptor *)reply {
    (void)event;
    (void)reply;
}

@end

static BongkarOpenHandler *BongkarHandler = nil;
static void BongkarStartWakeTimer(void) {
    if (BongkarWakeTimer != nil || BongkarHandler == nil) return;
    BongkarWakeTimer = [NSTimer scheduledTimerWithTimeInterval:0.1
                                                        target:BongkarHandler
                                                      selector:@selector(BongkarWakeTick:)
                                                      userInfo:nil
                                                       repeats:YES];
}

static void BongkarInstallOpenHandler(void) {
    BongkarPatchDelegate();
    if (BongkarHandler != nil) return;
    BongkarHandler = [[BongkarOpenHandler alloc] init];
    NSAppleEventManager *manager = [NSAppleEventManager sharedAppleEventManager];
    [manager setEventHandler:BongkarHandler
                 andSelector:@selector(handleOpenDocumentsEvent:withReplyEvent:)
               forEventClass:kCoreEventClass
                  andEventID:kAEOpenDocuments];
    [manager setEventHandler:BongkarHandler
                 andSelector:@selector(handleOpenAppEvent:withReplyEvent:)
               forEventClass:kCoreEventClass
                  andEventID:kAEOpenApplication];
    [manager setEventHandler:BongkarHandler
                 andSelector:@selector(handleOpenURLsEvent:withReplyEvent:)
               forEventClass:'GURL'
                  andEventID:'GKEY'];
}

static void BongkarPostWakeEvent(void) {
    NSWindow *window = BongkarTargetWindow;
    if (window == nil) {
        for (NSWindow *candidate in [NSApp windows]) {
            if (![candidate isKindOfClass:[NSPanel class]] && candidate.contentView) {
                window = candidate;
                break;
            }
        }
    }
    if (window == nil) return;
    [NSApp activateIgnoringOtherApps:YES];
    [window makeKeyAndOrderFront:nil];
    CGFloat screenHeight = window.screen.frame.size.height;
    CGPoint cgCenter = CGPointMake(NSMidX(window.frame), screenHeight - NSMidY(window.frame));
    CGEventRef cgEvent = CGEventCreateMouseEvent(NULL, kCGEventMouseMoved, cgCenter, 0);
    if (cgEvent != NULL) {
        CGEventPost(kCGHIDEventTap, cgEvent);
        CFRelease(cgEvent);
    }
    if (BongkarQueue.count > 0) BongkarStartWakeTimer();
}

@implementation NSView (BongkarDrag)

- (NSDragOperation)draggingEntered:(id<NSDraggingInfo>)sender {
    if (!BongkarIsTarget(self)) return NSDragOperationNone;
    if ([[sender.draggingPasteboard types] containsObject:NSPasteboardTypeFileURL]) {
        BongkarHighlight(self, YES);
        return NSDragOperationCopy;
    }
    return NSDragOperationNone;
}

- (void)draggingExited:(id<NSDraggingInfo>)sender {
    if (BongkarIsTarget(self)) BongkarHighlight(self, NO);
}

- (BOOL)prepareForDragOperation:(id<NSDraggingInfo>)sender {
    return BongkarIsTarget(self);
}

- (BOOL)performDragOperation:(id<NSDraggingInfo>)sender {
    if (!BongkarIsTarget(self)) return NO;
    BongkarHighlight(self, NO);
    BongkarEnsureQueue();
    NSArray<NSURL *> *urls = [sender.draggingPasteboard
        readObjectsForClasses:@[[NSURL class]]
                    options:@{ @"NSURLReadingFileURLsOnly": @YES }];
    for (NSURL *url in urls) {
        if (url.isFileURL) [BongkarQueue addObject:url.path];
    }
    if (urls.count > 0) {
        BongkarWritePending();
        BongkarPostWakeEvent();
    }
    return urls.count > 0;
}

- (void)concludeDragOperation:(id<NSDraggingInfo>)sender {
    if (BongkarIsTarget(self)) BongkarHighlight(self, NO);
}

@end

__attribute__((constructor))
static void BongkarEarlyInit(void) {
    BongkarInstallOpenHandler();
}

uint64_t bongkar_drop_install(void) {
    BongkarInstallOpenHandler();
    BongkarPatchDelegate();
    if (BongkarInstalled) return 1;
    NSWindow *best = nil;
    CGFloat bestArea = 0;
    for (NSWindow *window in [NSApp windows]) {
        if ([window isKindOfClass:[NSPanel class]] || !window.contentView) continue;
        CGFloat area = window.frame.size.width * window.frame.size.height;
        if (area > bestArea) {
            bestArea = area;
            best = window;
        }
    }
    if (best != nil) {
        [best.contentView registerForDraggedTypes:@[NSPasteboardTypeFileURL]];
        BongkarTargetWindow = best;
        BongkarInstalled = YES;
        return 1;
    }
    return 0;
}

static uint64_t BongkarWriteJoined(NSArray<NSString *> *paths, uint8_t *out, size_t cap) {
    NSString *joined = [paths componentsJoinedByString:@"\n"];
    const char *bytes = [joined UTF8String];
    size_t length = strlen(bytes);
    if (length > cap) length = cap;
    memcpy(out, bytes, length);
    return length;
}

uint64_t bongkar_drop_drain(uint8_t *out, size_t cap) {
    BongkarEnsureQueue();

    NSMutableArray<NSString *> *copy = [BongkarQueue mutableCopy];
    [BongkarQueue removeAllObjects];
    return BongkarWriteJoined(copy, out, cap);
}

uint64_t bongkar_pick_files(uint8_t *out, size_t cap) {
    NSOpenPanel *panel = [NSOpenPanel openPanel];
    panel.canChooseFiles = YES;
    panel.canChooseDirectories = YES;
    panel.allowsMultipleSelection = YES;
    panel.title = @"Open archive";
    if ([panel runModal] == NSModalResponseOK) {
        NSMutableArray<NSString *> *paths = [NSMutableArray array];
        for (NSURL *url in panel.URLs) {
            [paths addObject:url.path];
        }
        return BongkarWriteJoined(paths, out, cap);
    }
    return 0;
}

uint64_t bongkar_system_dark(void) {
    NSString *style = [[NSUserDefaults standardUserDefaults] stringForKey:@"AppleInterfaceStyle"];
    if (style != nil) return [style isEqualToString:@"Dark"] ? 1 : 0;
    return [[[NSApp effectiveAppearance] name] containsString:@"Dark"] ? 1 : 0;
}

uint64_t bongkar_pump_open(void) {
    BongkarInstallOpenHandler();
    BongkarPatchDelegate();
    (void)[NSApplication sharedApplication];
    BongkarEnsureQueue();
    NSDate *deadline = [NSDate dateWithTimeIntervalSinceNow:0.35];
    while (BongkarQueue.count == 0 && [deadline timeIntervalSinceNow] > 0) {
        @autoreleasepool {
            [[NSRunLoop currentRunLoop] runMode:NSDefaultRunLoopMode
                                     beforeDate:[NSDate dateWithTimeIntervalSinceNow:0.05]];
        }
    }
    BongkarWritePending();
    return BongkarQueue.count;
}

uint64_t bongkar_pick_dir(uint8_t *out, size_t cap) {
    NSOpenPanel *panel = [NSOpenPanel openPanel];
    panel.canChooseFiles = NO;
    panel.canChooseDirectories = YES;
    panel.canCreateDirectories = YES;
    panel.allowsMultipleSelection = NO;
    panel.prompt = @"Choose";
    panel.title = @"Choose destination folder";
    if ([panel runModal] == NSModalResponseOK && panel.URLs.count > 0) {
        const char *bytes = [[panel.URLs.firstObject path] UTF8String];
        size_t length = strlen(bytes);
        if (length > cap) length = cap;
        memcpy(out, bytes, length);
        return length;
    }
    return 0;
}
