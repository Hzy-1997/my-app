// pages/mapGuide/mapGuide.js 

import {
  mapGuideApi,
} from "../../api/index"


// ================= 工具函数：判断点是否在多边形内部（射线法） =================
function isPointInPolygon(point, polygon) {
  let x = point.longitude;
  let y = point.latitude;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    let xi = polygon[i].longitude,
      yi = polygon[i].latitude;
    let xj = polygon[j].longitude,
      yj = polygon[j].latitude;
    let intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

// ================= 顶部导航 Tab 布局常量（单位 rpx，需与 wxss 中 .top-menu 的宽度、边距保持一致） =================
const TAB_WIDTH = 120; // 单个标签宽度
const TAB_MARGIN = 10; // 标签左右外边距
const TAB_STEP = TAB_WIDTH + TAB_MARGIN * 2; // 每个标签占据的步长：140rpx
const LINE_WIDTH = 50; // 下划线宽度

Page({
  data: {
    // ================= 基础地图配置 =================
    longitude: 107.360323, // 地图中心点经度
    latitude: 32.475576, // 地图中心点纬度
    scale: 12, // 初始缩放级别（12级能看到宏观片区）
    markers: [], // 最终交给地图组件渲染的标记点数组

    // ================= 状态控制变量 =================
    isMaxZoom: false, // 终极开关：标记当前是否处于“点击聚合点强制炸开”的极限状态

    // ================= 景区边界多边形配置 =================
    polygons: [{
      points: [
        // 右上
        {
          latitude: 32.509646,
          longitude: 107.362451
        },
        {
          latitude: 32.50596,
          longitude: 107.385868,
        },
        {
          latitude: 32.498718,
          longitude: 107.405226,
        },
        {
          latitude: 32.489437,
          longitude: 107.414097,
        },
        {
          latitude: 32.476464,
          longitude: 107.418496,
        },

        //右下
        {
          latitude: 32.466923,
          longitude: 107.418787,
        },
        {
          latitude: 32.461937,
          longitude: 107.416918,
        },
        {
          latitude: 32.456243,
          longitude: 107.410479,
        },
        {
          latitude: 32.444705,
          longitude: 107.383972,
        },
        {
          latitude: 32.439565,
          longitude: 107.350206,
        },

        //左下
        {
          latitude: 32.438658,
          longitude: 107.331852
        },
        {
          latitude: 32.440398,
          longitude: 107.324614,
        },
        {
          latitude: 32.444723,
          longitude: 107.314303,
        },
        {
          latitude: 32.457758,
          longitude: 107.298143,
        },

        // 左上
        {
          latitude: 32.482522,
          longitude: 107.294853
        },
        {
          latitude: 32.496096,
          longitude: 107.315759,
        },
        {
          latitude: 32.504332,
          longitude: 107.33315,
        },
      ],
      strokeWidth: 2, // 边框宽度
      strokeColor: "#1E90FF", // 边框颜色
      fillColor: "#1E90FF22", // 填充颜色（末尾的22代表透明度）
    }],

    // ================= 层级 1：宏观 6个片区 =================
    level1Markers: [{
        id: 201,
        latitude: 32.478681,
        longitude: 107.374907,
        title: '核心-广场',
        isArea: true,
        iconPath: 'https://mapapi.qq.com/web/lbs/javascriptGL/demo/img/markerDefault.png',
        width: 35,
        height: 35,
        callout: {
          content: '核心-广场',
          display: 'BYCLICK',
          padding: 8
        }
      },
      {
        id: 202,
        latitude: 32.482447,
        longitude: 107.361236,
        title: '核心-剧院',
        isArea: true,
        iconPath: 'https://mapapi.qq.com/web/lbs/javascriptGL/demo/img/markerDefault.png',
        width: 35,
        height: 35,
        callout: {
          content: '核心-剧院',
          display: 'BYCLICK',
          padding: 8
        }
      },
      {
        id: 206,
        latitude: 32.473032,
        longitude: 107.356679,
        title: '东区-水幕',
        isArea: true,
        iconPath: 'https://mapapi.qq.com/web/lbs/javascriptGL/demo/img/markerDefault.png',
        width: 35,
        height: 35,
        callout: {
          content: '东区-水幕',
          display: 'BYCLICK',
          padding: 8
        }
      },
      {
        id: 207,
        latitude: 32.469777,
        longitude: 107.341632,
        title: '东区-花海',
        isArea: true,
        iconPath: 'https://mapapi.qq.com/web/lbs/javascriptGL/demo/img/markerDefault.png',
        width: 35,
        height: 35,
        callout: {
          content: '东区-花海',
          display: 'BYCLICK',
          padding: 8
        }
      },
      {
        id: 211,
        latitude: 32.472405,
        longitude: 107.404666,
        title: '西区-草坪',
        isArea: true,
        iconPath: 'https://mapapi.qq.com/web/lbs/javascriptGL/demo/img/markerDefault.png',
        width: 35,
        height: 35,
        callout: {
          content: '西区-草坪',
          display: 'BYCLICK',
          padding: 8
        }
      },
      {
        id: 212,
        latitude: 32.477191,
        longitude: 107.38616,
        title: '西区-舞台',
        isArea: true,
        iconPath: 'https://mapapi.qq.com/web/lbs/javascriptGL/demo/img/markerDefault.png',
        width: 35,
        height: 35,
        callout: {
          content: '西区-舞台',
          display: 'BYCLICK',
          padding: 8
        }
      }
    ],

    // ================= 层级 3：微观演出点 =================
    // 原始数据池，不会直接渲染，而是经过算法计算后再渲染
    level3Markers: [],

    // 顶部菜单 (修复了原先 id 重复的问题)
    topMenuList: [{
        id: 1,
        icon: "@",
        selectedIcon: "#",
        status: true,
        title: "演出"
      },
      {
        id: 2,
        icon: "@",
        selectedIcon: "#",
        status: true,
        title: "餐饮"
      },
      {
        id: 3,
        icon: "@",
        selectedIcon: "#",
        status: true,
        title: "购物"
      },
      {
        id: 4,
        icon: "@",
        selectedIcon: "#",
        status: true,
        title: "酒店"
      },
      {
        id: 5,
        icon: "@",
        selectedIcon: "#",
        status: true,
        title: "休闲"
      },
      {
        id: 6,
        icon: "@",
        selectedIcon: "#",
        status: true,
        title: "卫生间"
      },
      {
        id: 7,
        icon: "@",
        selectedIcon: "#",
        status: true,
        title: "服务"
      },
      {
        id: 8,
        icon: "@",
        selectedIcon: "#",
        status: true,
        title: "停车场"
      },
    ],

    isActive: 1,
    scrollLeft: 0, // 导航栏横向滚动距离（px）
    lineOffset: 0, // 下划线位置（px），由 calcLineOffset 计算
  },

  // ================= 页面生命周期：加载 =================
  onLoad() {
    // rpx 与 px 的换算比例（750rpx = 屏幕宽度），用于计算下划线位置和导航栏滚动距离
    const {
      windowWidth
    } = wx.getSystemInfoSync();
    this.rpxScale = windowWidth / 750;
    this.windowWidth = windowWidth;

    // 地图的真实缩放级别：手势缩放不会更新 data.scale，点击/聚合计算都以它为准
    this.realScale = this.data.scale;

    this.getMapList(0)

    // 初始化下划线位置（onLoad 里的 setData 会参与首次渲染，不会闪动画）
    const initIndex = Math.max(0, this.data.topMenuList.findIndex(t => t.id === this.data.isActive));
    this.setData({
      lineOffset: this.calcLineOffset(initIndex)
    });
    this.lastScale = this.data.scale;
  },

  // ================= 页面初次渲染完成后：测量导航栏真实布局 =================
  // onLoad 里按常量公式放置的只是初值；这里量一次真实位置并以此为准
  // （Vant 也是这么做的：实际渲染的宽度/间距和 rpx 公式有细微出入时，误差会随标签序号累积）
  onReady() {
    const query = wx.createSelectorQuery();
    query.selectAll('.top-menu').boundingClientRect(); // 所有标签
    query.select('.navbar').boundingClientRect(); // 滚动容器
    query.select('.navbar').scrollOffset(); // 当前滚动距离（此时应为 0，保险起见取真实值）
    query.select('.tabs-line').boundingClientRect(); // 下划线真实宽度
    query.exec((res) => {
      const [tabRects, navRect, navOffset, lineRect] = res;
      if (!tabRects || !tabRects.length || !navRect) return; // 测不到就沿用公式兜底

      const scrolled = navOffset ? navOffset.scrollLeft : 0;
      // 每个标签在“滚动内容坐标系”里的真实左边缘与宽度（px）
      this.navTabs = tabRects.map((r) => ({
        left: r.left - navRect.left + scrolled,
        width: r.width
      }));
      // 真实的一个标签位宽度（用前两个标签的间距推算）
      this.navStepPx = this.navTabs.length > 1 ?
        this.navTabs[1].left - this.navTabs[0].left :
        TAB_STEP * this.rpxScale;
      // 视口宽、下划线宽，以测量为准
      this.navViewportWidth = navRect.width;
      this.navLineWidth = lineRect ? lineRect.width : LINE_WIDTH * this.rpxScale;
      // 内容总宽用标签自身推算：最后一个标签的右边缘 + 一个边距（与首标签的左边距一致）
      // 注意：不能用 .nav-inner 的宽度——块级布局下它只等于可视宽度，会把最大滚动距离算成 0，导致滚动失效
      const lastTab = this.navTabs[this.navTabs.length - 1];
      this.navContentWidth = lastTab.left + lastTab.width + this.navTabs[0].left;

      // 用真实位置修正当前选中标签的下划线
      const activeIndex = this.data.topMenuList.findIndex((t) => t.id === this.data.isActive);
      if (activeIndex > -1) {
        this.setData({
          lineOffset: this.calcLineOffset(activeIndex)
        });
      }
    });
  },

  // ================= 核心渲染逻辑 =================
  renderMarkers(scale) {
    if (scale <= 13) {
      this.setData({
        markers: this.data.level1Markers
      });
    } else {
      const clusteredMarkers = this.calculateClusters(this.data.level3Markers, scale);
      this.setData({
        markers: clusteredMarkers
      });
    }
  },

  // ================= 【核心算法】自研点聚合计算 =================
  calculateClusters(rawMarkers, currentScale) {
    // 【1. 极致缩放判断】如果缩放到18级及以上，或者用户强制点击了聚合点（isMaxZoom为true）
    // 则不再聚合，把所有原始点位直接返回展示
    if (currentScale >= 18 || this.data.isMaxZoom) {
      return rawMarkers.map(single => ({ ...single }));
    }

    // 【2. 计算聚合半径】随着缩放级别(currentScale)变大，聚合半径呈指数级缩小
    // 基础半径是 0.002，缩放级别比16大多少，就乘多少次 0.6
    // 比如：16级时半径为0.002，17级时为0.0012，使得放大后点位更容易散开
    const clusterRadius = 0.002 * Math.pow(0.6, currentScale - 16);
    let clusters = []; // 存放所有聚合簇的数组，每一项包含中心点坐标和内部包含的原始点集合

    // 【3. 遍历所有原始点位，进行就近合并】
    rawMarkers.forEach(point => {
      let added = false; // 标记当前点是否已经被加入到了已有的聚合簇中

      // 遍历当前已存在的所有聚合簇
      for (let i = 0; i < clusters.length; i++) {
        const c = clusters[i];

        // 计算当前点到该聚合簇中心点的经纬度差值
        const dLat = point.latitude - c.centerLat;
        const dLng = point.longitude - c.centerLng;

        // 计算两点之间的相对直线距离（勾股定理，由于是微小范围，直接用经纬度差近似）
        const distance = Math.sqrt(dLat * dLat + dLng * dLng);

        // 如果距离小于设定的聚合半径，说明它们离得很近，应该聚合在一起
        if (distance < clusterRadius) {
          // 将当前点加入该聚合簇
          c.points.push(point);

          // 重新计算该聚合簇的中心点（取所有点的平均经纬度）
          c.centerLat = (c.centerLat * (c.points.length - 1) + point.latitude) / c.points.length;
          c.centerLng = (c.centerLng * (c.points.length - 1) + point.longitude) / c.points.length;

          added = true; // 标记已加入
          break; // 跳出循环，处理下一个点
        }
      }

      // 如果遍历完所有已有的聚合簇，发现这个点离谁都不够近，那就自立门户，新建一个聚合簇
      if (!added) {
        clusters.push({
          centerLat: point.latitude,
          centerLng: point.longitude,
          points: [point] // 当前簇里只有它自己
        });
      }
    });

    // 【4. 将聚合结果转换为地图组件能识别的 Marker 数组】
    let finalMarkers = clusters.map((cluster, index) => {
      const count = cluster.points.length; // 获取该聚合簇里包含的点位数量

      // 情况 A：如果这个簇里只有1个点，说明它是孤立点，直接按原来的样式渲染
      if (count === 1) {
        const single = cluster.points[0];
        return { ...single };
      }
      // 情况 B：如果这个簇里有多个点，就渲染成一个“聚合点”（显示包含的数量）
      else {
        return {
          // 聚合点的 ID 从 9000 开始分配，防止和真实点位的 ID 冲突
          // （后面的点击事件就是通过 markerId >= 9000 来判断用户点的是聚合点）
          id: 9000 + index,
          latitude: cluster.centerLat, // 使用计算好的中心点
          longitude: cluster.centerLng,
          iconPath: 'https://mapapi.qq.com/web/lbs/javascriptGL/demo/img/markerDefault.png',
          width: 35,
          height: 35,
          callout: {
            // 气泡提示：显示【数量个】以及第一个点位的标题（作为一个代表）
            content: `【${count}个】${cluster.points[0].title}`,
            display: 'ALWAYS',
            padding: 6,
            borderRadius: 8,
            bgColor: '#ffffff',
            color: '#333333',
            fontSize: 12
          }
        };
      }
    });

    return finalMarkers;
  },

  // ================= 监听地图手势缩放与拖动 =================
  onRegionChange(e) {
    const mapCtx = wx.createMapContext('showMap', this);

    // ----- 1. 处理拖动结束（边界回弹检测） -----
    if (e.type === 'end' && e.causedBy === 'drag') {
      // 拖动地图说明用户已离开刚才点击的聚合点：解除“强制炸开”，按当前缩放级别重新聚合
      if (this.data.isMaxZoom) {
        this.setData({
          isMaxZoom: false
        });
        this.renderMarkers(this.realScale);
      }

      setTimeout(() => {
        mapCtx.getCenterLocation({
          success: (res) => {
            const polygon = this.data.polygons[0].points;
            const inBounds = isPointInPolygon(res, polygon);

            if (!inBounds) {
              wx.showToast({
                title: '已到达边界',
                icon: 'none',
                duration: 1500
              });

              // 【核心修改】：平滑滑动回中心点 
              mapCtx.moveToLocation({
                latitude: this.data.latitude,
                longitude: this.data.longitude
              });
            }
          }
        });
      }, 1000);
      return;
    }

    // ----- 2. 处理缩放结束 -----
    if (e.type !== 'end' || e.causedBy !== 'scale') return;

    mapCtx.getScale({
      success: (res) => {
        const realScale = res.scale;
        this.realScale = realScale;
        if (Math.abs(realScale - this.lastScale) < 0.2) return;

        const oldLevel = this.getLevelByScale(this.lastScale);
        const newLevel = this.getLevelByScale(realScale);

        this.lastScale = realScale;

        if (realScale < 18) {
          this.setData({
            isMaxZoom: false
          });
        }

        if (oldLevel !== newLevel || newLevel === 3) {
          this.renderMarkers(realScale);
        }
      }
    });
  },

  // ================= 辅助方法：根据缩放级别划分层级 =================
  getLevelByScale(scale) {
    if (scale <= 13) return 1;
    return 3;
  },

  // ================= 获取数据列表 =================
  async getMapList(index) {
    wx.showLoading({
      title: '加载中',
    })
    let res = await mapGuideApi.mapPoints({
      type: index
    })
    // 后端返回的是演出原始数据，保留全部字段，只补上地图渲染必需的 marker 属性
    const markers = (res.data || []).map(item => ({
      ...item,
      iconPath: 'https://mapapi.qq.com/web/lbs/javascriptGL/demo/img/markerDefault.png',
      width: 35,
      height: 35,
      callout: {
        content: item.title,
        display: 'BYCLICK',
        padding: 8
      }
    }));
    this.setData({
      level3Markers: markers,
      isMaxZoom: false // 换了分类，之前点击聚合点的“强制炸开”状态不再有意义
    });
    wx.hideLoading()
    this.renderMarkers(this.realScale);
  },

  // ================= 点击片区 / 聚合点：放大并平移到目标位置 =================
  zoomToTarget(target, scale, isMaxZoom) {
    const mapCtx = wx.createMapContext('showMap', this);

    const apply = () => {
      this.setData({
        scale: scale,
        isMaxZoom: isMaxZoom
      });
      this.lastScale = scale;
      this.realScale = scale;

      // 平滑移动视野，移动结束后再按新的缩放级别渲染点位
      mapCtx.moveToLocation({
        latitude: target.latitude,
        longitude: target.longitude,
        success: () => {
          setTimeout(() => this.renderMarkers(scale), 400);
        }
      });
    };

    // data.scale 已等于目标值但地图实际不在该级别时（中间手势缩放过），setData 不会生效，
    // 先写回真实缩放级别制造一次变化，再设置目标值
    if (this.data.scale === scale && this.realScale !== scale) {
      this.setData({
        scale: this.realScale
      }, apply);
    } else {
      apply();
    }
  },

  // ================= 统一点击事件处理 =================
  onMarkerTap(e) {
    if (!e.detail.markerId) return;

    const now = Date.now();
    if (this.lastClickTime && now - this.lastClickTime < 600) return;
    this.lastClickTime = now;

    const markerId = e.detail.markerId;
    const target = this.data.markers.find(m => m.id === markerId);

    if (!target) return;

    // 情况 1：点击的是 层级 1（片区）
    if (target.isArea) {
      this.zoomToTarget(target, 17, false);
    }
    // 情况 2：点击的是自研聚合出来的“聚合点”
    else if (markerId >= 9000) {
      this.zoomToTarget(target, 18, true);
    }
    // 情况 3：点击的是普通的演出点
    else {
      console.log("普通点位")
      wx.showModal({
        title: '演出详情',
        content: target.callout.content,
        showCancel: false
      });
    }
  },

  // =================  标签切换  =================
  async menuType(e) {
    const type = Number(e.currentTarget.dataset.type);
    const index = Number(e.currentTarget.dataset.index);
    if (type === this.data.isActive) return;
    this.setData({
      isActive: type,
      // 下划线滑到新标签下方：transform 值变化会触发 CSS transition 补间动画
      lineOffset: this.calcLineOffset(index),
    });
    this.scrollNavTo(index);
    this.getMapList(index)
  },

  // ================= 计算下划线的位置（单位 px） =================
  calcLineOffset(index) {
    // 优先用 onReady 里量到的真实布局：下划线中心 = 标签左边缘 + 标签宽度的一半
    // （文字在标签里是居中的，所以线对准标签中心，就正好在文字下方居中）
    const tab = this.navTabs && this.navTabs[index];
    if (tab) {
      return tab.left + tab.width / 2 - (this.navLineWidth || LINE_WIDTH * this.rpxScale) / 2;
    }
    // 兜底公式（onReady 测量完成前 / 测量失败时使用）
    const leftRpx = index * TAB_STEP + TAB_MARGIN + (TAB_WIDTH - LINE_WIDTH) / 2;
    return leftRpx * this.rpxScale;
  },

  // ================= 导航栏滚动到选中标签对应的位置 =================
  scrollNavTo(index) {
    // 优先用 onReady 量到的真实布局（步长/视口宽/内容宽），公式仅作兜底
    const stepPx = this.navStepPx || TAB_STEP * this.rpxScale; // 一个标签位的像素宽度
    const viewportWidth = this.navViewportWidth || this.windowWidth; // 可视区域宽度
    const contentWidth = this.navContentWidth || this.data.topMenuList.length * stepPx; // 标签总宽度
    const maxScroll = Math.max(0, contentWidth - viewportWidth); // 最大可滚动距离

    // 滚动规则（和你描述的一致）：
    // 点第 1~2 个不滚，点第 3~4 个往左滚 1 个标签位，点第 5~6 个滚 2 个，点第 7~8 个滚 3 个……
    // 点靠右的标签时把后面的露出来；反之点靠左的标签 scrollLeft 变小，自然往右滑回来
    let target = Math.floor(index / 2) * stepPx;

    // 在原规则基础上，保证点击的“下一个标签”也完整露出来
    // （比如点倒数第 2 个“厕所”时，最后一个“停车”要完整展示，而不是只露一条边）
    const nextTab = this.navTabs && this.navTabs[index + 1];
    if (nextTab) {
      const needed = nextTab.left + nextTab.width + this.navTabs[0].left - viewportWidth;
      if (needed > target) target = needed;
    }

    if (target > maxScroll) target = maxScroll; // 最多滚到最后一个标签贴右边界

    // 用户手动滑动过导航栏时，data.scrollLeft 与实际位置不一致，以 bindscroll 记录的实际位置为准
    const current = this.navScrollLeft != null ? this.navScrollLeft : this.data.scrollLeft;
    if (Math.abs(target - current) < 0.5) return; // 已经在目标位置

    if (Math.abs(this.data.scrollLeft - target) < 0.5) {
      // scroll-left 属性值不变化就不会触发滚动，先写回实际位置强制制造一次变化
      this.setData({
        scrollLeft: current
      }, () => {
        this.setData({
          scrollLeft: target
        });
      });
    } else {
      this.setData({
        scrollLeft: target
      });
    }
  },

  // ================= 记录导航栏实际滚动位置（手动滑动后点击逻辑依然准确） =================
  onNavbarScroll(e) {
    this.navScrollLeft = e.detail.scrollLeft;
  }
});