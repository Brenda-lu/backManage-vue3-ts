const contentConfig = {
  pageName: 'users',
  header: {
    title: '用户列表',
    btnTitle: '新建用户'
  },
  propsList: [
    // 1.selection 2.index
    { type: 'selection', label: '选择', width: '80px' },
    { type: 'index', label: '序号', width: '80px' },

    { type: 'normal', label: '用户名', prop: 'name', width: '150px' },
    { type: 'normal', label: '真实姓名', prop: 'realname', width: '150px' },
    { type: 'normal', label: '手机号码', prop: 'cellphone', width: '150px' },

    {
      type: 'custom',
      prop: 'enable',
      slotName: 'enable',
      label: '状态',
      placeholder: '请选择查询的状态',
      options: [
        { label: '启用', value: 1 },
        { label: '禁用', value: 0 }
      ]
    },

    { type: 'timer', label: '创建时间', prop: 'createAt' },
    { type: 'timer', label: '更新时间', prop: 'updateAt' },
    { type: 'handler', label: '操作', width: '150px' }
  ]
}

export default contentConfig
