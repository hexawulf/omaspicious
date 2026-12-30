pragma ComponentBehavior: Bound
import QtQuick

// The countdown, the customs with the public holiday beside them, and the animals of 太歲.
Column {
  id: root
  required property Model m

  Row {
    spacing: root.m.px(28)

    Animal {
      id: beast
      width: Math.round(root.m.px(212))
      height: width
      animal: root.m.countdown.animal
      ink: root.m.urgent
      Accessible.role: Accessible.Graphic
      Accessible.name: root.m.yearName
    }
    Column {
      anchors.verticalCenter: beast.verticalCenter
      width: root.width - beast.width - parent.spacing

      Label {
        m: root.m
        strong: true
        size: m.countdown.phase === "before" ? 104 : 58
        lineHeight: Math.round(m.px(m.countdown.phase === "before" ? 92 : 58))
        lineHeightMode: Text.FixedHeight
        // Large type leaves much air under it. The next line belongs close to it.
        bottomPadding: -Math.round(m.px(m.countdown.phase === "before" ? 26 : 9))
        text: m.countTitle()
      }
      Label { m: root.m; width: parent.width; wrapMode: Text.Wrap; text: m.countText() }
      Label { m: root.m; strong: true; quiet: true; size: 20; text: m.yearPillarText() }
    }
  }

  Item { width: 1; height: root.m.px(14) }

  Repeater {
    model: root.m.customs

    Item {
      id: custom
      required property var modelData
      readonly property int when: root.m.when(modelData.date)
      width: root.width
      height: Math.round(root.m.px(root.m.compact ? 38 : 46))

      Rectangle { width: root.m.px(6); height: parent.height; color: custom.modelData.holiday ? root.m.urgent : root.m.line }
      Label {
        id: when
        m: root.m
        quiet: true
        x: m.px(20)
        anchors.verticalCenter: parent.verticalCenter
        text: m.shortDate(custom.modelData.date)
      }
      Label {
        id: name
        m: root.m
        strong: true
        quiet: custom.when < 0
        size: 19
        x: m.px(118)
        anchors.verticalCenter: parent.verticalCenter
        text: m.cn(custom.modelData.name)
      }
      Label {
        id: meaning
        m: root.m
        quiet: custom.when < 0
        x: m.px(216)
        width: Math.min(implicitWidth, root.width - x - m.px(20))
        elide: Text.ElideRight
        anchors.verticalCenter: parent.verticalCenter
        text: m.customText(custom.modelData)
      }
      // Today.
      Rectangle {
        visible: custom.when === 0
        x: meaning.x + meaning.width + root.m.px(5)
        anchors.verticalCenter: parent.verticalCenter
        width: root.m.px(13)
        height: width
        radius: width / 2
        color: root.m.urgent
      }
    }
  }

  Item { width: 1; height: root.m.px(14) }

  Item {
    width: root.width
    height: animals.y + animals.height
    Label { id: tai; m: root.m; strong: true; size: 17; text: m.lang === "zh-CN" ? "犯太岁" : "犯太歲" }
    Label {
      id: animals
      m: root.m
      x: tai.width + m.px(12)
      y: tai.baselineOffset - baselineOffset
      width: root.width - x
      wrapMode: Text.Wrap
      text: m.taiSuiText()
    }
  }
  // 犯太歲 says it already in Chinese.
  Label { visible: !m.zh; m: root.m; quiet: true; size: 13; width: root.width; wrapMode: Text.Wrap; text: m.t("year.taiSui") + "." }
}
