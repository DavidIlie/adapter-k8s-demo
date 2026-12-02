import {
  createK8sAdapter,
  defineTarget,
  envoyNativeRouting,
  httpRouteExposure,
  kubernetesCluster,
} from "@next-community/adapter-k8s";

const host = "donezo.davidinfra.co.uk";

export default createK8sAdapter({
  defaultPool: "web",
  pools: {
    web: {
      routes: ["appPages", "pages"],
      scaling: { min: 2, max: 4, targetCPU: 70 },
      resources: { cpu: "50m", memory: "192Mi", cpuLimit: "1", memoryLimit: "768Mi" },
    },
    api: {
      routes: ["appRoutes", "pagesApi"],
      scaling: { min: 1, max: 2, targetCPU: 70 },
      resources: { cpu: "50m", memory: "128Mi", cpuLimit: "1", memoryLimit: "512Mi" },
    },
  },
  env: {
    APP_ORIGIN: `https://${host}`,
    DATABASE_URL: { secret: "adapter-demo-runtime", key: "DATABASE_URL" },
  },
  cache: {
    enabled: true,
    provider: "valkey",
    url: "redis://donezo-cache.adapter-demo.svc.cluster.local:6379",
  },
  containerStrategy: "shared-image",
  imagePullSecrets: ["docker-regcred"],
  networkPolicy: {
    podCidrs: ["10.42.0.0/16"],
    nodeCidrs: ["10.4.0.0/24"],
  },
  routingService: {
    scaling: { min: 1, max: 2, targetCPU: 70 },
    resources: { cpu: "50m", memory: "128Mi", cpuLimit: "500m", memoryLimit: "384Mi" },
    failureMode: "closed",
  },
  target: defineTarget({
    cluster: kubernetesCluster({
      identity: {
        kind: "kubernetes-namespace-uid",
        namespace: "kube-system",
        uid: "a6ab80dd-d965-4ebe-91d4-1079bff0a802",
      },
      access: { kind: "kubeconfig-context", context: "admin@uk-cluster" },
      network: {
        podCidrs: { kind: "static", cidrs: ["10.42.0.0/16"] },
        nodeCidrs: { kind: "static", cidrs: ["10.4.0.0/24"] },
        missingSourcePolicy: "fail",
      },
    }),
    exposure: httpRouteExposure({
      className: "envoy",
      parentRefs: [{ name: "envoy-external", namespace: "network", sectionName: "https" }],
      hosts: [{ hostname: host, tls: { enabled: true } }],
      escapedSlashes: "external",
      annotations: {
        "gatus.home-operations.com/endpoint": JSON.stringify({
          name: "Donezo",
          group: "Demo",
          url: `https://${host}/api/status`,
          conditions: ["[STATUS] == 200"],
        }),
      },
      ingressSources: {
        podSelectors: [
          {
            namespace: "envoy-gateway-system",
            labels: {
              "app.kubernetes.io/name": "envoy",
              "gateway.envoyproxy.io/owning-gateway-name": "envoy-external",
              "gateway.envoyproxy.io/owning-gateway-namespace": "network",
            },
          },
          {
            namespace: "envoy-gateway-system",
            labels: {
              "app.kubernetes.io/name": "envoy",
              "gateway.envoyproxy.io/owning-gatewayclass": "envoy",
            },
          },
        ],
      },
    }),
    routing: envoyNativeRouting({ gatewayClassName: "envoy", escapedSlashes: "external" }),
  }),
});
