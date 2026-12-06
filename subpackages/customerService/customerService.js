// subpackages/customerService/customerService.js

const app = getApp()



import {
  data
} from "./data"

import {
  topBarHeight
} from "../../utils/util"

import {
  displayApi
} from "../../api/index"

Page({

  /**
   * 页面的初始数据
   */
  data: {
    navTitle: "游客服务",
    data: data,
    gImgUrl: app.globalData.gImgUrl,
    bannerList: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getBannerList()
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

  phoneCall() {
    wx.makePhoneCall({
      phoneNumber: '13800138000'
    })
  },

  convenienceServices(i) {
    console.log(i)
    let {
      id
    } = i.currentTarget.dataset
    wx.navigateTo({
      url: `/subpackages/serviceDetails/serviceDetails?type=${id}`,
    })
  },

  // AI客服
  consultNow() {
    wx.navigateTo({
      url: `/subpackages/intelligentService/intelligentService`,
    })
  },

  // 首页轮播图列表
  async getBannerList() {
    let res = await displayApi.bannerImageList({
      positionCode: 22,
    })
    this.setData({
      bannerList: res.data
    })
    console.log(this.data.bannerList)
  },



})