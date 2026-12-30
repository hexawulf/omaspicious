pragma ComponentBehavior: Bound
import QtQuick
import qs.Ui
import "panel"
import "panel/Once.js" as Once

// The window of the almanac. The content is built when it first opens.
Panel {
  id: root
  moduleName: "io.github.hexawulf.omaspicious"
  manageIpc: false

  required property Model m
  required property Item anchorItem
  required property var hostWidget

  function open() {
    m.show("day")
    m.goToToday()
    m.unfolding = Once.firstToday(m.todayKey)
    controller.show()
  }

  Binding { target: root.m; property: "roomWidth"; value: panel.availableCardWidth; when: panel.availableCardWidth > 0 }
  Binding { target: root.m; property: "roomHeight"; value: panel.availableCardHeight; when: panel.availableCardHeight > 0 }

  KeyboardPanel {
    id: panel
    anchorItem: root.anchorItem
    owner: root.hostWidget
    bar: root.bar
    open: root.opened
    padding: 0
    focusTarget: panel.loadedContent
    contentWidth: panel.fittedContentWidth(root.m.cardWidth)
    contentHeight: panel.fittedContentHeight(panel.loadedContentHeight)

    content: PanelContent {
      m: root.m
      anchors.fill: parent
      roomHeight: panel.availableCardHeight - panel.verticalContentInset
      onCloseRequested: root.close()
      onTabRequested: function(direction) {
        if (root.bar && typeof root.bar.switchPanelFrom === "function") root.bar.switchPanelFrom(root.hostWidget, direction)
      }
    }
  }
}
