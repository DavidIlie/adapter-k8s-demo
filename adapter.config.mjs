import {
  createK8sAdapter,
  defineTarget,
  envoyNativeRouting,
  gatewayApiExposure,
  kubernetesCluster,
} from "@next-community/adapter-k8s";

export default createK8sAdapter({
  defaultPool: "web",
  pools: {
    web: {
      routes: ["appPages", "pages"],
      scaling: { min: 1, max: 3, targetCPU: 70 },
      resources: { cpu: "100m", memory: "256Mi", cpuLimit: "1", memoryLimit: "768Mi" },
    },
    api: {
      routes: ["appRoutes", "pagesApi"],
      scaling: { min: 1, max: 3, targetCPU: 70 },
      resources: { cpu: "100m", memory: "192Mi", cpuLimit: "1", memoryLimit: "512Mi" },
    },
  },
  env: {
    APP_ORIGIN: "https://adapter-demo.davidhome.ro",
    DATABASE_URL: { secret: "adapter-demo-runtime", key: "DATABASE_URL" },
  },
  cache: {
    enabled: true,
    provider: "valkey",
    url: "redis://dragonfly.databases.svc.cluster.local:6379",
  },
  containerStrategy: "shared-image",
  imagePullSecrets: ["docker-regcred"],
  networkPolicy: {
    podCidrs: ["10.42.0.0/16"],
    nodeCidrs: ["192.168.100.0/24"],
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
        uid: "79238877-7aa7-41a2-becc-8d20dc087037",
      },
      access: { kind: "kubeconfig-context", context: "admin@kubernetes" },
      network: {
        podCidrs: { kind: "static", cidrs: ["10.42.0.0/16"] },
        nodeCidrs: { kind: "static", cidrs: ["192.168.100.0/24"] },
        missingSourcePolicy: "fail",
      },
    }),
    exposure: gatewayApiExposure({
      className: "eg",
      hosts: [{ hostname: "adapter-demo.davidhome.ro", tls: { enabled: true } }],
      certManager: {
        issuerRef: { name: "letsencrypt-production", kind: "ClusterIssuer" },
      },
      ingressSources: {
        podSelectors: [
          {
            namespace: "envoy-gateway-system",
            labels: {
              "app.kubernetes.io/name": "envoy",
              "gateway.envoyproxy.io/owning-gatewayclass": "eg",
            },
          },
        ],
      },
    }),
    routing: envoyNativeRouting({ gatewayClassName: "eg", escapedSlashes: "external" }),
  }),
});
