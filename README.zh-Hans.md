# 地图

## 概述 {#overview}

用“地图”在选定的 Mac 上查找地点、预览路线。结果临时显示在 Apple 地图上。即使不共享当前位置，也能规划行程。

## 功能 {#features}

- 按名称搜索地点，或输入街道地址查找位置。
- 从查询结果中选取起点和终点，也可以使用地图中心或手动输入坐标。
- 查看步行或驾车的距离和预计用时。预览路线不会启动实时导航。需要继续时，可以在所选 Mac 的 Apple 地图中打开终点。
- 界面支持简体中文和英语。组件不在后台运行任务，不保存位置历史，也不支持导出、脚本或切换地图服务商。

## 开始使用 {#getting-started}

1. 安装“地图”后，将它加入一个领域。选择用于发起请求的 Mac，启用需要的“Apple 地图”操作，把“地图”视图连接到该来源。核对地图上方显示的 Mac。
2. 输入名称后选择“搜索地点”，或输入地址后选择“查找地址”。对照标记和地址。没有结果时，可以改用更准确的关键词或手动选点。
3. 选择“起点”或“终点”，在对应结果上点“选择此点”。也可以移动地图后点“选取地图中心”，或输入纬度和经度后点“使用坐标”。用同样的方法设置另一个点。
4. 设置两个不同的点后，选择“步行”或“驾车”，再点“预览路线”。没有可用路线时，先检查起终点和出行方式。用完后点“清空地图”。

## 示例 {#examples}

**区分同名地点。** 在这个虚构示例中，两个标记都叫“Aster Hall”。根据地址，将 1 West Sample Road 设为起点，1 East Sample Road 设为终点。示例中的步行路线约 1.3 公里，预计用时 16 分钟。

**在聊天中查找地点。** 试着说“用 Apple 地图查找波士顿公共图书馆”。批准后，在发起请求的设备上打开最近一轮对话的任务详情，即可查看临时地图。聊天可以请求搜索地点、查找地址和预览路线。助手只收到回执，无法读取地图结果。如果地址敏感，直接在“地图”视图中输入，避免写进聊天消息。

**在聊天中预览路线。** 给出两个不同的坐标和出行方式，例如“用 Apple 地图预览从 12.125, -34.25 到 12.13, -34.26 的步行路线”。这里的坐标只作示例，可能没有可用路线。预览只显示在发起请求的设备上，最长保留五分钟。新一轮对话开始或授权撤销后，旧预览也会失效。在其他设备上批准请求不会将地图复制到该设备。

如果没有结果，请核对地点名称，或在“地图”视图中手动选点。重新打开任务详情不会再次查询，也不会自动定位或打开外部应用。

## 使用条件 {#requirements}

客户端和工作区服务器都需要 Aides 0.8.3 或更高版本，并支持 Apple 宿主能力 v1 和聊天摘要 v1。还需要兼容的地图视图，以及能联网访问 Apple 地图的 Mac。路线是否可用取决于地区和出行方式。关闭定位服务后仍能手动选点。

## 权限 {#permissions}

Aides 在每次操作前都会检查绑定并请求批准。搜索会将地点名称或地址发送给 Apple 地图，路线预览会发送起点和终点坐标以及步行或驾车的选择。请在原生地图中查看结果，保留 Apple 的来源标识和法律链接。详见 [Apple 地图服务条款（附件 6）](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/)。

以下两项操作仅限“地图”视图发起，可分别授权。

- 单次获取所选 Mac 的当前位置。macOS 可能在该设备上询问定位权限。如果拒绝，保持该操作关闭并手动选点即可。
- 将一个终点发送到所选 Mac 的 Apple 地图。如果结果不明，请先检查该设备上的地图，再决定是否重试。

如果设备离线或授权有变，请先检查同一台 Mac 并重新核对权限。

## 开发 {#development}

正式安装须通过 Aides 签名目录。GitHub Release 仅记录版本变更。下方生成的本地安装包仅供隔离测试。

### 离线检查

使用 Node.js 24.12 或更高版本，将 AIDES_COMPONENT_CLI 设为已审阅的 Aides 组件工具仓中 cli/index.mts 的绝对路径。所有工作流引用应固定到同一个支持地图和聊天摘要的工具提交。

~~~sh
node "$AIDES_COMPONENT_CLI" publication check --version 1.1.0
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
unzip -t dist/*.zip
~~~

离线用例使用合成数据，无需访问设备、网络或真实地点。

### 隔离宿主检查

将 AIDES_DEBUG_SERVER 和 AIDES_DESKTOP 分别指向隔离的调试程序。在仓库根目录用同一份工具执行以下命令。

~~~sh
node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/maps-1.1.0.zip
for state in normal empty error denied; do
  node "$AIDES_COMPONENT_CLI" preview component views/maps.json "$state" test/fixtures/preview.json zh-Hans
done
~~~

离线预览只检查声明和合成样例。用接入测试服务的原生视图验证同名地点、地址查询、空结果、路线不可用、坐标越界、定位被拒和打开结果不明。分别测试拒绝请求和审批期间撤销绑定，确认两种情况下都不派发操作。检查其他审批设备无法取得地图副本，卸载后绑定已清除。在发起请求的设备上确认临时地图保留 Apple 标识和法律链接，并在到期、开启新一轮对话或撤权后消失。检查过期预览不会触发新的查询。系统权限和 Apple 服务响应须另在获授权的设备上实测。

## 参与贡献 {#contributing}

请阅读[贡献指南](CONTRIBUTING.md)和[开发检查表](AGENTS.md)。每次修改都应附合成回归用例，并更新[变更日志](CHANGELOG.zh-Hans.md)。

## 许可 {#license}

采用 [MIT 许可](LICENSE)。分发副本时请保留版权和许可声明。
