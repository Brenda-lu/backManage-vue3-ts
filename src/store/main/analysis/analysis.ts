import { defineStore } from 'pinia'
import {
  getAmountListData,
  getGoodsCategoryCount,
  getGoodsCategorySale,
  getGoodsCategoryFavor,
  getGoodsAddressSale
} from '@/service/main/analysis/analysis'

interface AmountListData {
  amountList: any[]
  goodsCategoryCount: any[]
  goodsCategorySale: any[]
  goodsCategoryFavor: any[]
  goodsAddressSale: any[]
}
const useAnalysisStore = defineStore('analysis', {
  state: (): AmountListData => ({
    amountList: [],
    goodsCategoryCount: [],
    goodsCategorySale: [],
    goodsCategoryFavor: [],
    goodsAddressSale: []
  }),
  actions: {
    async fetchAmountListDataAction() {
      const res1 = await getAmountListData()
      this.amountList = res1.data

      const res2 = await getGoodsCategoryCount()
      this.goodsCategoryCount = res2.data

      const res3 = await getGoodsCategorySale()
      this.goodsCategorySale = res3.data

      const res4 = await getGoodsCategoryFavor()
      this.goodsCategoryFavor = res4.data

      const res5 = await getGoodsAddressSale()
      this.goodsAddressSale = res5.data
    }
  }
})

export default useAnalysisStore
