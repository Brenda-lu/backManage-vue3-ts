import { myRequest } from '../..'

// 获取商品金额列表数据
export const getAmountListData = () => myRequest.get({ url: '/goods/amount/list' })
// 获取商品分类数量数据
export const getGoodsCategoryCount = () => myRequest.get({ url: '/goods/category/count' })
// 获取商品分类销售数据
export const getGoodsCategorySale = () => myRequest.get({ url: '/goods/category/sale' })
// 获取商品分类收藏数据
export const getGoodsCategoryFavor = () => myRequest.get({ url: '/goods/category/favor' })
// 获取商品地址销售数据
export const getGoodsAddressSale = () => myRequest.get({ url: '/goods/address/sale' })
