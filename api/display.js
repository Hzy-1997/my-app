import {
  request
} from "../utils/request"

// 轮播图管理
export const bannerImageList = (data) => {
  return request({
    url: "/wx/display/banner",
    method: "get",
    data
  })
}


// 首页弹窗管理
export const popupImage = (data) => {
  return request({
    url: "/wx/display/popup",
    method: "get",
    data
  })
}