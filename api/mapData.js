import {
  request
} from "../utils/request"


// 地图列表获取
export const mapPoints = (data) => {
  return request({
    url: "/wx/mapGuide/mapPoints",
    method: "get",
    data
  })
}