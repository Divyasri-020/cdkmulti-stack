import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import * as autoscaling from 'aws-cdk-lib/aws-autoscaling';

interface LoadBalancerStackProps extends cdk.StackProps {
  vpc: ec2.Vpc;
  asg: autoscaling.AutoScalingGroup;
}

export class LoadbalancingstackStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: LoadBalancerStackProps) {
    super(scope, id, props);

    const albSG = new ec2.SecurityGroup(this, 'AlbSGs', {
      vpc: props.vpc,
      allowAllOutbound: true,
    });
    albSG.addIngressRule(ec2.Peer.anyIpv4(), ec2.Port.tcp(80));

    const alb = new elbv2.ApplicationLoadBalancer(this, 'MyALBs', {
      vpc: props.vpc,
      internetFacing: true,
      securityGroup: albSG,
    });

    const listener = alb.addListener('Listener', { port: 80, open: true });

    listener.addTargets('TargetGroup', {
      port: 80,
      targets: [props.asg],
      healthCheck: { path: '/', interval: cdk.Duration.seconds(30) },
    });

    new cdk.CfnOutput(this, 'ALBDNS', { value: alb.loadBalancerDnsName });
  }
}
